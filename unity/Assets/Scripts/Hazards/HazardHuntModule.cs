using System.Collections.Generic;
using System.Linq;
using Meta.XR.MRUtilityKit;
using MetaQuestEpp.Core;
using UnityEngine;

namespace MetaQuestEpp.Hazards
{
    // Modulo M2: distribuye riesgos virtuales sobre piso/paredes/techo reales y cronometra.
    public class HazardHuntModule : MonoBehaviour
    {
        public static HazardHuntModule Instance { get; private set; }

        [System.Serializable]
        public class HazardPrefab { public string hazardId; public HazardSpot prefab; }
        public List<HazardPrefab> prefabs = new();

        readonly List<HazardSpot> spawned = new();
        float remaining;
        bool running;

        void Awake() => Instance = this;

        public void Spawn(ScenarioDefinition scenario)
        {
            var room = MRUK.Instance.GetCurrentRoom();
            foreach (var h in scenario.hazards)
            {
                var p = prefabs.FirstOrDefault(x => x.hazardId == h.id);
                if (p == null || room == null) continue;
                var label = h.placement switch
                {
                    "floor" => MRUKAnchor.SceneLabels.FLOOR,
                    "ceiling" => MRUKAnchor.SceneLabels.CEILING,
                    "table" => MRUKAnchor.SceneLabels.TABLE,
                    _ => MRUKAnchor.SceneLabels.WALL_FACE,
                };
                var filter = new LabelFilter(label);
                if (room.GenerateRandomPositionOnSurface(MRUK.SurfaceType.FACING_UP | MRUK.SurfaceType.VERTICAL | MRUK.SurfaceType.FACING_DOWN,
                        0.2f, filter, out var pos, out var normal))
                {
                    spawned.Add(Instantiate(p.prefab, pos, Quaternion.LookRotation(normal)));
                }
            }
            remaining = scenario.time_limit_seconds > 0 ? scenario.time_limit_seconds : 120;
            running = true;
        }

        void Update()
        {
            if (!running) return;
            remaining -= Time.deltaTime;
            if (remaining <= 0) End();
        }

        public void OnHazardFound(HazardSpot spot)
        {
            if (spawned.All(s => s.Found)) End();
        }

        void End()
        {
            running = false;
            var s = TrainingSession.Current;
            foreach (var h in spawned.Where(h => !h.Found)) s.Record("missed", h.hazardId);
            int score = spawned.Count == 0 ? 0 : Mathf.RoundToInt(100f * spawned.Count(h => h.Found) / spawned.Count);
            s.Finish(score);
        }
    }
}
