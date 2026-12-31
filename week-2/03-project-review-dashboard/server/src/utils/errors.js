export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export class ProviderError extends Error {}

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export function assertObjectId(value, field) {
  if (typeof value !== "string" || !OBJECT_ID.test(value)) {
    throw new HttpError(400, `"${field}" must be a valid ID.`);
  }
  return value;
}

export function assertText(value, field, maxLength) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `"${field}" is required and must be a non-empty string.`);
  }
  if (value.trim().length > maxLength) {
    throw new HttpError(400, `"${field}" must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

export function assertOptionalText(value, field, maxLength) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string") {
    throw new HttpError(400, `"${field}" must be a string.`);
  }
  if (value.trim().length > maxLength) {
    throw new HttpError(400, `"${field}" must be at most ${maxLength} characters.`);
  }
  return value.trim();
}
