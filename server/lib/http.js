export const text = (x) => (typeof x === "string" ? x.trim() : "");
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const reject = (condition, message, status = 400) => {
  if (condition) throw new HttpError(status, message);
};
export const wrap = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res, next))
    .catch(next);
