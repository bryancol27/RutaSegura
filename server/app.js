import express from 'express';
import {randomUUID,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {db,query,one,all,initialize,hashPassword,tokenHash} from './db.js';

const app=express();app.disable('x-powered-by');app.use(express.json({limit:'100kb'}));
const text=x=>typeof x==='string'?x.trim():'';
class HttpError extends Error {constructor(status,message){super(message);this.status=status}}
const reject=(condition,message,status=400)=>{if(condition)throw new HttpError(status,message)};
const wrap=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
const roles=(...allowed)=>(req,res,next)=>allowed.includes(req.user.rol)?next():next(new HttpError(403,'No tienes permiso para esta acción.'));
const admin=roles('administrador'),manager=roles('administrador','coordinador');
const recordAudit=(u,action)=>query('INSERT INTO auditoria VALUES (?,?,?,?)',[randomUUID(),u.usuario,action,new Date().toISOString()]);
const canRoute=(u,r)=>u.rol!=='conductor'||r.conductorId===u.conductorId;
const getRoute=async(req)=>{const route=await one('SELECT * FROM rutas WHERE id=?',[req.params.id]);reject(!route,'Ruta no encontrada.',404);reject(!canRoute(req.user,route),'No tienes permiso para esta ruta.',403);return route};
function verifyPassword(password,stored){const parts=stored.split(':');if(parts.length!==2)return false;const expected=Buffer.from(parts[1],'hex'),actual=scryptSync(password,parts[0],64);return expected.length===actual.length&&timingSafeEqual(expected,actual)}
app.use(wrap(async(req,res,next)=>{await initialize();next()}));
const apiSpec={openapi:'3.0.3',info:{title:'Ruta Segura API',version:'3.0.0',description:'API REST. Los errores responden JSON con la propiedad error.'},components:{securitySchemes:{bearerAuth:{type:'http',scheme:'bearer'}}},security:[{bearerAuth:[]}],paths:{'/api/login':{post:{security:[],summary:'Iniciar sesión',requestBody:{required:true,content:{'application/json':{schema:{type:'object',required:['usuario','clave'],properties:{usuario:{type:'string'},clave:{type:'string',format:'password'}}}}}},responses:{200:{description:'Token de sesión'},401:{description:'Credenciales inválidas'}}}},...Object.fromEntries([['/api/datos','get','Consultar datos autorizados'],['/api/conductores','post','Crear conductor'],['/api/vehiculos','post','Crear vehículo'],['/api/rutas','post','Crear ruta'],['/api/rutas/{id}','patch','Editar ruta'],['/api/rutas/{id}/registros','post','Registrar novedad'],['/api/rutas/{id}/entregas','post','Registrar entrega'],['/api/usuarios','post','Crear usuario']].map(([path,method,summary])=>[path,{[method]:{summary,...(path.includes('{id}')?{parameters:[{name:'id',in:'path',required:true,schema:{type:'string'}}]}:{}),responses:{200:{description:'Operación correcta'},400:{description:'Validación fallida'},401:{description:'Autenticación requerida'},403:{description:'Acceso denegado'}}}}]))}};
// Los cuerpos de ejemplo hacen que las operaciones puedan probarse desde Swagger.
const exampleBodies={
 '/api/conductores':{nombre:'Conductor de ejemplo'},
 '/api/vehiculos':{placa:'ABC123'},
 '/api/rutas':{origen:'Bogotá',destino:'Tunja',inicio:'2027-12-20T08:00',fin:'2027-12-20T10:00',conductorId:'c1',vehiculoId:'v1'},
 '/api/rutas/{id}':{estado:'En curso'},
 '/api/rutas/{id}/registros':{tipo:'Inspección',descripcion:'Luces revisadas',critica:false},
 '/api/rutas/{id}/entregas':{cliente:'Cliente ficticio',direccion:'Dirección ficticia',orden:1},
 '/api/usuarios':{nombre:'Usuario de ejemplo',usuario:'usuario-ejemplo',clave:'Ejemplo2026!',rol:'conductor',conductorId:'c1'}
};
for(const [path,example] of Object.entries(exampleBodies)){
 const method=path==='/api/rutas/{id}'?'patch':'post';
 apiSpec.paths[path][method].requestBody={required:true,content:{'application/json':{schema:{type:'object',example}}}};
}
app.get('/api/openapi.json',(req,res)=>res.json(apiSpec));
app.get(['/api/docs','/api/docs/'],(req,res)=>res.type('html').send(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ruta Segura API</title><link rel="stylesheet" href="/swagger-assets/swagger-ui.css"></head><body><div id="swagger-ui"></div><script src="/swagger-assets/swagger-ui-bundle.js"></script><script>window.onload=()=>SwaggerUIBundle({url:'/api/openapi.json',dom_id:'#swagger-ui'});</script></body></html>`));
app.get('/api/health',wrap(async(req,res)=>{await one('SELECT 1 AS ok');res.json({status:'ok'})}));
app.post('/api/login',wrap(async(req,res)=>{const usuario=text(req.body.usuario),clave=String(req.body.clave||'');reject(!usuario||!clave,'Indica usuario y contraseña.');const u=await one('SELECT * FROM usuarios WHERE usuario=? AND activo=1',[usuario]);reject(!u||!verifyPassword(clave,u.clave),'Usuario o contraseña incorrectos.',401);const token=randomBytes(32).toString('hex');await query('INSERT INTO sesiones VALUES (?,?,?)',[tokenHash(token),u.id,Date.now()+8*3600000]);await recordAudit(u,'Inicio de sesión');res.json({token,usuario:{id:u.id,nombre:u.nombre,usuario:u.usuario,rol:u.rol,conductorId:u.conductorId}})}));
app.use('/api',wrap(async(req,res,next)=>{const token=(req.headers.authorization||'').replace(/^Bearer /,'');reject(!token,'Inicia sesión para continuar.',401);const u=await one('SELECT u.id,u.nombre,u.usuario,u.rol,u.conductorId,u.activo FROM sesiones s JOIN usuarios u ON u.id=s.usuarioId WHERE s.token=? AND s.vence>? AND u.activo=1',[tokenHash(token),Date.now()]);reject(!u,'Sesión no válida.',401);req.user=u;req.token=token;next()}));
app.post('/api/logout',wrap(async(req,res)=>{await query('DELETE FROM sesiones WHERE token=?',[tokenHash(req.token)]);res.json({ok:true})}));
app.get('/api/datos',wrap(async(req,res)=>{const isDriver=req.user.rol==='conductor';const rutas=await all(`SELECT * FROM rutas ${isDriver?'WHERE conductorId=?':''} ORDER BY rowid`,isDriver?[req.user.conductorId]:[]);const [registros,entregas,conductores,vehiculos]=await Promise.all([all(`SELECT registros.* FROM registros JOIN rutas ON rutas.id=registros.rutaId ${isDriver?'WHERE rutas.conductorId=?':''} ORDER BY registros.fecha`,isDriver?[req.user.conductorId]:[]),all(`SELECT entregas.* FROM entregas JOIN rutas ON rutas.id=entregas.rutaId ${isDriver?'WHERE rutas.conductorId=?':''} ORDER BY entregas.orden`,isDriver?[req.user.conductorId]:[]),all('SELECT * FROM conductores ORDER BY nombre'),all('SELECT * FROM vehiculos ORDER BY placa')]);for(const r of rutas){r.registros=registros.filter(x=>x.rutaId===r.id).map(x=>({...x,critica:!!x.critica}));r.entregas=entregas.filter(x=>x.rutaId===r.id)}const result={rutas,conductores,vehiculos,usuario:req.user};if(req.user.rol==='administrador'){result.usuarios=await all('SELECT id,nombre,usuario,rol,conductorId,activo FROM usuarios ORDER BY nombre');result.auditoria=await all('SELECT usuario,accion,fecha FROM auditoria ORDER BY rowid DESC LIMIT 50')}res.json(result)}));
app.post('/api/conductores',manager,wrap(async(req,res)=>{const nombre=text(req.body.nombre);reject(!nombre||nombre.length>120,'Indica un nombre de hasta 120 caracteres.');const r={id:randomUUID(),nombre};await query('INSERT INTO conductores VALUES (?,?)',[r.id,r.nombre]);await recordAudit(req.user,`Creó conductor ${nombre}`);res.status(201).json(r)}));
app.patch('/api/conductores/:id',manager,wrap(async(req,res)=>{const nombre=text(req.body.nombre);reject(!nombre||nombre.length>120,'Indica un nombre de hasta 120 caracteres.');const r=await query('UPDATE conductores SET nombre=? WHERE id=?',[nombre,req.params.id]);reject(!r.rowsAffected,'Conductor no encontrado.',404);await recordAudit(req.user,`Actualizó conductor ${nombre}`);res.json({ok:true})}));
app.post('/api/vehiculos',manager,wrap(async(req,res)=>{const placa=text(req.body.placa).toUpperCase();reject(!/^[A-Z0-9-]{5,10}$/.test(placa),'Indica una placa válida.');reject(await one('SELECT id FROM vehiculos WHERE upper(placa)=?',[placa]),'La placa ya está registrada.');const r={id:randomUUID(),placa,disponible:1};await query('INSERT INTO vehiculos VALUES (?,?,?)',[r.id,r.placa,r.disponible]);await recordAudit(req.user,`Creó vehículo ${placa}`);res.status(201).json(r)}));
app.patch('/api/vehiculos/:id',manager,wrap(async(req,res)=>{const old=await one('SELECT * FROM vehiculos WHERE id=?',[req.params.id]);reject(!old,'Vehículo no encontrado.',404);const placa=text(req.body.placa??old.placa).toUpperCase();const disponible=req.body.disponible===undefined?old.disponible:Number(req.body.disponible===true);reject(req.body.disponible!==undefined&&typeof req.body.disponible!=='boolean','Disponibilidad inválida.');reject(!/^[A-Z0-9-]{5,10}$/.test(placa)||await one('SELECT id FROM vehiculos WHERE upper(placa)=? AND id<>?',[placa,old.id]),'Placa inválida o duplicada.');await query('UPDATE vehiculos SET placa=?,disponible=? WHERE id=?',[placa,disponible,old.id]);await recordAudit(req.user,`Actualizó vehículo ${placa}`);res.json({ok:true})}));
async function routeError(r,old,tx){
 const readOne=async(sql,args)=> (await tx.execute({sql,args})).rows[0];
 const readAll=async(sql,args)=> (await tx.execute({sql,args})).rows;
 if(![r.origen,r.destino,r.inicio,r.fin,r.conductorId,r.vehiculoId].every(x=>typeof x==='string'&&x.trim())||!Number.isFinite(Date.parse(r.inicio))||!Number.isFinite(Date.parse(r.fin))||Date.parse(r.fin)<=Date.parse(r.inicio))return 'Revisa los campos y las fechas.';
 if(!await readOne('SELECT id FROM conductores WHERE id=?',[r.conductorId]))return 'Conductor no encontrado.';
 const v=await readOne('SELECT * FROM vehiculos WHERE id=?',[r.vehiculoId]);
 if(!v)return 'Vehículo no encontrado.';
 if(!v.disponible&&(!old||r.vehiculoId!==old.vehiculoId||old.estado==='Cancelada'))return 'El vehículo está marcado como no disponible.';
 if(r.estado!=='Cancelada'){
  const rows=await readAll("SELECT * FROM rutas WHERE id<>? AND estado<>'Cancelada' AND (conductorId=? OR vehiculoId=?)",[r.id||'',r.conductorId,r.vehiculoId]);
  if(rows.some(x=>Date.parse(r.inicio)<Date.parse(x.fin)&&Date.parse(r.fin)>Date.parse(x.inicio)))return 'El conductor o vehículo ya tiene una ruta en ese horario.';
 }
 return '';
}
async function saveRoute(r,existingId){
 const tx=await db.transaction('write');
 try{
  const old=existingId?(await tx.execute({sql:'SELECT * FROM rutas WHERE id=?',args:[existingId]})).rows[0]:null;
  if(existingId){reject(!old,'Ruta no encontrada.',404);r={...old,...r};}
  reject(!['Programada','En curso','Finalizada','Cancelada'].includes(r.estado),'Estado inválido.');
  const error=await routeError(r,old,tx);reject(error,error);
  if(existingId)await tx.execute({sql:'UPDATE rutas SET origen=?,destino=?,inicio=?,fin=?,conductorId=?,vehiculoId=?,estado=? WHERE id=?',args:[r.origen,r.destino,r.inicio,r.fin,r.conductorId,r.vehiculoId,r.estado,r.id]});
  else await tx.execute({sql:'INSERT INTO rutas VALUES (?,?,?,?,?,?,?,?)',args:Object.values(r)});
  await tx.commit();return r;
 }catch(error){await tx.rollback();throw error;}
}
app.post('/api/rutas',manager,wrap(async(req,res)=>{
 const r={id:randomUUID(),origen:text(req.body.origen),destino:text(req.body.destino),inicio:text(req.body.inicio),fin:text(req.body.fin),conductorId:text(req.body.conductorId),vehiculoId:text(req.body.vehiculoId),estado:'Programada'};
 await saveRoute(r);await recordAudit(req.user,`Creó ruta ${r.origen} a ${r.destino}`);res.status(201).json(r);
}));
app.patch('/api/rutas/:id',manager,wrap(async(req,res)=>{
 const changes={};for(const k of ['origen','destino','inicio','fin','conductorId','vehiculoId','estado'])if(req.body[k]!==undefined)changes[k]=text(req.body[k]);
 const r=await saveRoute(changes,req.params.id);await recordAudit(req.user,`Actualizó ruta ${r.origen} a ${r.destino}`);res.json(r);
}));
app.post('/api/rutas/:id/registros',wrap(async(req,res)=>{const r=await getRoute(req);const tipo=text(req.body.tipo),descripcion=text(req.body.descripcion),valor=tipo==='Gasto'?Number(req.body.valor):null,critica=tipo==='Inspección'&&req.body.critica===true?1:0;reject(!['Inspección','Incidencia','Gasto'].includes(tipo)||!descripcion||descripcion.length>1000||(tipo==='Gasto'&&(!Number.isFinite(valor)||valor<=0)),'Completa la descripción y un valor válido.');const row={id:randomUUID(),rutaId:r.id,tipo,descripcion,valor,critica,fecha:new Date().toISOString()};await query('INSERT INTO registros VALUES (?,?,?,?,?,?,?)',Object.values(row));await recordAudit(req.user,`Agregó ${tipo} a ruta ${r.origen} - ${r.destino}`);res.status(201).json(row)}));
app.post('/api/rutas/:id/entregas',manager,wrap(async(req,res)=>{const r=await getRoute(req),cliente=text(req.body.cliente),direccion=text(req.body.direccion),orden=Number(req.body.orden);reject(!cliente||!direccion||!Number.isInteger(orden)||orden<1,'Completa cliente, dirección y orden.');const row={id:randomUUID(),rutaId:r.id,cliente,direccion,orden,estado:'Pendiente'};await query('INSERT INTO entregas VALUES (?,?,?,?,?,?)',Object.values(row));await recordAudit(req.user,`Agregó entrega para ${cliente}`);res.status(201).json(row)}));
app.patch('/api/entregas/:id',wrap(async(req,res)=>{const e=await one('SELECT * FROM entregas WHERE id=?',[req.params.id]);reject(!e,'Entrega no encontrada.',404);const r=await one('SELECT * FROM rutas WHERE id=?',[e.rutaId]);reject(!r||!canRoute(req.user,r),'No tienes permiso para esta entrega.',403);const estado=text(req.body.estado);reject(!['Pendiente','Entregada','No entregada'].includes(estado),'Estado inválido.');await query('UPDATE entregas SET estado=? WHERE id=?',[estado,e.id]);await recordAudit(req.user,`Actualizó entrega para ${e.cliente}`);res.json({ok:true})}));
app.post('/api/usuarios',admin,wrap(async(req,res)=>{const nombre=text(req.body.nombre),usuario=text(req.body.usuario),clave=String(req.body.clave||''),rol=text(req.body.rol),conductorId=rol==='conductor'?text(req.body.conductorId):null;reject(!nombre||!/^[-a-zA-Z0-9_.]{3,30}$/.test(usuario)||clave.length<10||!['administrador','coordinador','conductor'].includes(rol)||(rol==='conductor'&&!await one('SELECT id FROM conductores WHERE id=?',[conductorId])),'Completa los campos; la contraseña debe tener al menos 10 caracteres.');reject(await one('SELECT id FROM usuarios WHERE usuario=?',[usuario]),'El nombre de usuario ya existe.');await query('INSERT INTO usuarios(id,nombre,usuario,clave,rol,conductorId) VALUES (?,?,?,?,?,?)',[randomUUID(),nombre,usuario,hashPassword(clave),rol,conductorId]);await recordAudit(req.user,`Creó usuario ${usuario}`);res.status(201).json({ok:true})}));
app.patch('/api/usuarios/:id',admin,wrap(async(req,res)=>{const u=await one('SELECT * FROM usuarios WHERE id=?',[req.params.id]);reject(!u,'Usuario no encontrado.',404);const nombre=req.body.nombre===undefined?u.nombre:text(req.body.nombre),rol=req.body.rol===undefined?u.rol:text(req.body.rol),conductorId=rol==='conductor'?text(req.body.conductorId??u.conductorId):null,activo=req.body.activo===undefined?u.activo:Number(req.body.activo===true),clave=req.body.clave?String(req.body.clave):'';reject(!nombre||!['administrador','coordinador','conductor'].includes(rol)||(rol==='conductor'&&!await one('SELECT id FROM conductores WHERE id=?',[conductorId]))||(clave&&clave.length<10),'Revisa nombre, rol, conductor y contraseña.');reject(u.id===req.user.id&&(!activo||rol!=='administrador'),'No puedes desactivar ni quitar el rol administrador de tu propia cuenta.');await query('UPDATE usuarios SET nombre=?,rol=?,conductorId=?,activo=?,clave=? WHERE id=?',[nombre,rol,conductorId,activo,clave?hashPassword(clave):u.clave,u.id]);if(clave||!activo)await query('DELETE FROM sesiones WHERE usuarioId=?',[u.id]);await recordAudit(req.user,`Actualizó usuario ${u.usuario}`);res.json({ok:true})}));
app.use('/api',(req,res)=>res.status(404).json({error:'Ruta de API no encontrada.'}));
app.use((err,req,res,next)=>{if(err.type==='entity.parse.failed')return res.status(400).json({error:'El cuerpo de la solicitud no contiene JSON válido.'});if(err.type==='entity.too.large')return res.status(413).json({error:'La solicitud supera el tamaño permitido.'});const status=err instanceof HttpError?err.status:500;if(status===500)console.error('Error interno:',err);res.status(status).json({error:status===500?'Error interno al procesar la solicitud.':err.message})});
export default app;
