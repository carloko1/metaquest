using System;
using System.Collections.Generic;
using UnityEngine;

namespace MetaQuestEpp.Core
{
    [Serializable]
    public class SessionEvent
    {
        public string ts;
        public string verb;     // equipped, removed, identified, missed, completed
        public string @object;  // id del item o riesgo
    }

    [Serializable]
    public class SessionResult
    {
        public string client_session_id;
        public string scenario_code;
        public string worker_rut;
        public string started_at;
        public string ended_at;
        public List<string> ppe_sequence = new();
        public int score;
        public List<SessionEvent> events = new();
    }

    // Estado de una sesion de capacitacion en curso. Los modulos (EPP, riesgos) registran eventos aqui.
    public class TrainingSession : MonoBehaviour
    {
        public static TrainingSession Current { get; private set; }

        public ScenarioDefinition Scenario { get; private set; }
        public SessionResult Result { get; private set; }
        public bool IsRunning { get; private set; }

        public event Action<SessionResult> Completed;

        void Awake() => Current = this;

        public void Begin(ScenarioDefinition scenario, string workerRut)
        {
            Scenario = scenario;
            Result = new SessionResult
            {
                client_session_id = $"{SystemInfo.deviceUniqueIdentifier}-{DateTime.UtcNow.Ticks}",
                scenario_code = scenario.code,
                worker_rut = workerRut,
                started_at = DateTime.UtcNow.ToString("o"),
            };
            IsRunning = true;
        }

        public void Record(string verb, string objectId)
        {
            if (!IsRunning) return;
            Result.events.Add(new SessionEvent { ts = DateTime.UtcNow.ToString("o"), verb = verb, @object = objectId });
            if (verb == "equipped") Result.ppe_sequence.Add(objectId);
        }

        public void Finish(int score = 0)
        {
            if (!IsRunning) return;
            IsRunning = false;
            Result.score = score;
            Result.ended_at = DateTime.UtcNow.ToString("o");
            Record("completed", Scenario.code);
            Completed?.Invoke(Result);
        }
    }
}
