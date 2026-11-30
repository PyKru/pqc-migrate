import { createSign } from "node:crypto";
export const s = () => createSign("RSA-SHA256");
