-- Catalogo base global (tenant_id NULL).
INSERT INTO scenarios (tenant_id, code, title, module, pass_score, definition) VALUES
(NULL, 'epp-basico', 'Colocacion de EPP basico', 'ppe_donning', 80, '{
  "module": "ppe_donning",
  "task": "Trabajo general en planta con ruido y proyeccion de particulas",
  "items": ["casco", "lentes", "protector_auditivo", "chaleco", "guantes", "guantes_latex", "arnes"],
  "expected_order": ["chaleco", "casco", "lentes", "protector_auditivo", "guantes"],
  "forbidden_items": ["guantes_latex", "arnes"]
}'),
(NULL, 'riesgos-planta', 'Deteccion de riesgos en planta', 'hazard_hunt', 70, '{
  "module": "hazard_hunt",
  "time_limit_seconds": 120,
  "hazards": [
    {"id": "derrame", "label": "Derrame de liquido en el piso", "placement": "floor"},
    {"id": "cable_expuesto", "label": "Cable electrico expuesto", "placement": "wall"},
    {"id": "extintor_bloqueado", "label": "Extintor obstruido", "placement": "wall"},
    {"id": "carga_suspendida", "label": "Carga suspendida sin senalizar", "placement": "ceiling"}
  ]
}');
