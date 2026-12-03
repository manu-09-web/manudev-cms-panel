// Revisión: el dictamen del agente revisor (ReviewReport en la especificación)

export interface Hallazgo {
  issue?: string;
  order_index?: number | null;
  [clave: string]: unknown;
}

export interface Revision {
  report_id: string;
  findings: Hallazgo[];
  audited_at: string;
}
