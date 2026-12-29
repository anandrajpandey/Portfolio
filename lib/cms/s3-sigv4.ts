import crypto from "crypto";

export interface S3Config {
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
  prefix: string;
}

/**
 * Resolves S3 credentials from Amplify-safe `PORTFOLIO_*` env vars first,
 * falling back to standard `AWS_*` env vars for local/EC2/ECS usage.
 */
export function getS3Config(): S3Config | null {
  const bucket = (
    process.env.PORTFOLIO_S3_BUCKET ||
    process.env.AWS_S3_BUCKET ||
    ""
  ).trim();
  const accessKeyId = (
    process.env.PORTFOLIO_AWS_ACCESS_KEY_ID ||
    process.env.AWS_ACCESS_KEY_ID ||
    ""
  ).trim();
  const secretAccessKey = (
    process.env.PORTFOLIO_AWS_SECRET_ACCESS_KEY ||
    process.env.AWS_SECRET_ACCESS_KEY ||
    ""
  ).trim();
  const region = (
    process.env.PORTFOLIO_AWS_REGION ||
    process.env.AWS_REGION ||
    "ap-south-1"
  ).trim();
  const sessionToken = (
    process.env.PORTFOLIO_AWS_SESSION_TOKEN ||
    process.env.AWS_SESSION_TOKEN ||
    ""
  ).trim();
  const prefix = (
    process.env.PORTFOLIO_S3_PREFIX || "portfolio"
  )
    .trim()
    .replace(/^\/+|\/+$/g, "");

  if (!bucket || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return {
    bucket,
    region,
    accessKeyId,
    secretAccessKey,
    sessionToken: sessionToken || undefined,
    prefix: prefix || "portfolio",
  };
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmac(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function encodeS3Key(key: string): string {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function signS3Request(params: {
  config: S3Config;
  method: "GET" | "PUT" | "DELETE";
  key: string;
  body: Buffer;
  contentType?: string;
}): { url: string; headers: Record<string, string> } {
  const { config, method, key, body, contentType } = params;
  const host = `${config.bucket}.s3.${config.region}.amazonaws.com`;
  const canonicalUri = `/${encodeS3Key(key)}`;
  const url = `https://${host}${canonicalUri}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const headerEntries: Record<string, string> = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };

  if (contentType) {
    headerEntries["content-type"] = contentType;
  }
  if (config.sessionToken) {
    headerEntries["x-amz-security-token"] = config.sessionToken;
  }

  const sortedKeys = Object.keys(headerEntries).sort();
  const canonicalHeaders = sortedKeys
    .map((k) => `${k}:${headerEntries[k].trim()}\n`)
    .join("");
  const signedHeaders = sortedKeys.join(";");

  const canonicalRequest = [
    method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${config.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, config.region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const fetchHeaders: Record<string, string> = {
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    Authorization: authorization,
  };
  if (contentType) {
    fetchHeaders["Content-Type"] = contentType;
  }
  if (config.sessionToken) {
    fetchHeaders["x-amz-security-token"] = config.sessionToken;
  }

  return { url, headers: fetchHeaders };
}

export async function s3GetObject(
  config: S3Config,
  relativeKey: string,
): Promise<Buffer | null> {
  const fullKey = `${config.prefix}/${relativeKey.replace(/^\/+/, "")}`;
  const { url, headers } = signS3Request({
    config,
    method: "GET",
    key: fullKey,
    body: Buffer.alloc(0),
  });

  const res = await fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (res.status === 404 || res.status === 403) {
    // 403 is returned by S3 when object doesn't exist and bucket lacks s3:ListBucket permission
    if (res.status === 404) return null;
    const text = await res.text().catch(() => "");
    if (text.includes("NoSuchKey") || text.includes("AccessDenied")) {
      return null;
    }
    throw new Error(`S3 GET failed (${res.status}): ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`S3 GET failed (${res.status}): ${text.slice(0, 200)}`);
  }

  return Buffer.from(await res.arrayBuffer());
}

export async function s3PutObject(
  config: S3Config,
  relativeKey: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  const fullKey = `${config.prefix}/${relativeKey.replace(/^\/+/, "")}`;
  const { url, headers } = signS3Request({
    config,
    method: "PUT",
    key: fullKey,
    body,
    contentType,
  });

  const res = await fetch(url, {
    method: "PUT",
    headers,
    body: new Uint8Array(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`S3 PUT failed (${res.status}): ${text.slice(0, 200)}`);
  }
}
