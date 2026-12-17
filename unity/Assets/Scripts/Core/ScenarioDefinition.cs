using System;
using System.Collections.Generic;

namespace MetaQuestEpp.Core
{
    // Espejo del JSON de escenario (StreamingAssets/scenarios o GET /v1/scenarios).
    [Serializable]
    public class ScenarioDefinition
    {
        public string code;
        public string title;
        public string module;          // ppe_donning | hazard_hunt | industry
        public int pass_score;
        public string task;
        public List<string> items = new();
        public List<string> expected_order = new();
        public List<string> forbidden_items = new();
        public int time_limit_seconds;
        public List<HazardDefinition> hazards = new();
    }

    [Serializable]
    public class HazardDefinition
    {
        public string id;
        public string label;
        public string placement;       // floor | wall | ceiling | table
    }
}
