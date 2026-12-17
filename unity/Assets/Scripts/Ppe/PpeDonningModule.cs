using System.Collections.Generic;
using System.Linq;
using MetaQuestEpp.Core;
using UnityEngine;

namespace MetaQuestEpp.Ppe
{
    // Modulo M1: instancia los items del escenario sobre una superficie real (mesa detectada por MRUK)
    // y calcula un puntaje local de referencia. El puntaje oficial lo calcula la API.
    public class PpeDonningModule : MonoBehaviour
    {
        [System.Serializable]
        public class ItemPrefab { public string itemId; public PpeItem prefab; }

        public List<ItemPrefab> prefabs = new();
        public Transform spawnSurface;      // asignado por TableSurfaceFinder
        public float spacing = 0.18f;

        readonly List<PpeItem> spawned = new();

        public void Spawn(ScenarioDefinition scenario)
        {
            var items = scenario.items.OrderBy(_ => Random.value).ToList(); // orden aleatorio en la mesa
            for (int i = 0; i < items.Count; i++)
            {
                var p = prefabs.FirstOrDefault(x => x.itemId == items[i]);
                if (p == null) { Debug.LogWarning($"Sin prefab para {items[i]}"); continue; }
                var pos = spawnSurface.position + spawnSurface.right * ((i - items.Count / 2f) * spacing) + Vector3.up * 0.05f;
                spawned.Add(Instantiate(p.prefab, pos, spawnSurface.rotation));
            }
        }

        // Llamado por el boton "Termine" del panel.
        public void Complete()
        {
            var s = TrainingSession.Current;
            s.Finish(LocalScore(s.Scenario, s.Result.ppe_sequence));
        }

        // Misma regla que api/src/lib/scoring.js. Mantener sincronizadas.
        public static int LocalScore(ScenarioDefinition sc, List<string> actual)
        {
            int missing = sc.expected_order.Count(id => !actual.Contains(id));
            int wrong = actual.Count(id => sc.forbidden_items.Contains(id));
            var relevant = actual.Where(id => sc.expected_order.Contains(id)).ToList();
            int orderErrors = 0;
            for (int i = 1; i < relevant.Count; i++)
                if (sc.expected_order.IndexOf(relevant[i]) < sc.expected_order.IndexOf(relevant[i - 1])) orderErrors++;
            return Mathf.Max(0, 100 - missing * 20 - wrong * 10 - orderErrors * 10);
        }
    }
}
