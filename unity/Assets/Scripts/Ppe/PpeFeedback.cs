using MetaQuestEpp.Core;
using TMPro;
using UnityEngine;

namespace MetaQuestEpp.Ppe
{
    // Panel flotante con retroalimentacion inmediata (correcto / no corresponde a la tarea).
    public class PpeFeedback : MonoBehaviour
    {
        public static PpeFeedback Instance { get; private set; }
        public TMP_Text label;
        public AudioSource okSound;
        public AudioSource errorSound;

        void Awake() => Instance = this;

        public void Show(string itemId, ScenarioDefinition scenario)
        {
            bool forbidden = scenario != null && scenario.forbidden_items.Contains(itemId);
            label.text = forbidden ? $"{itemId}: no corresponde a esta tarea" : $"{itemId}: equipado";
            (forbidden ? errorSound : okSound)?.Play();
        }
    }
}
