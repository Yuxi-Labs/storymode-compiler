// Lightweight re-export of the JSON schema as a JS object for runtime consumers.
// Imported via exportsIndex.
// Using resolveJsonModule, direct import yields typed object.
import schema from './ir.schema.json';
export const IR_SCHEMA: any = schema;
