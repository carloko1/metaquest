using MetaQuestEpp.Core;
using UnityEngine;

namespace MetaQuestEpp.Ppe
{
    // Zona invisible ligada a la cabeza/torso/manos del usuario (hijo del CenterEyeAnchor o de los
    // anchors de mano del OVRCameraRig). Cuando el trabajador acerca un PpeItem del slot correcto, se equipa.
    [RequireComponent(typeof(Collider))]
    public class BodySlotZone : MonoBehaviour
    {
        public BodySlot slot;
        public Transform attachAnchor;

        void Reset() => GetComponent<Collider>().isTrigger = true;

        void OnTriggerEnter(Collider other)
        {
            var item = other.GetComponentInParent<PpeItem>();
            if (item == null || item.IsEquipped) return;

            var session = TrainingSession.Current;
            if (item.slot != slot)
            {
                session?.Record("misplaced", item.itemId);
                return;
            }

            item.MarkEquipped(attachAnchor != null ? attachAnchor : transform);
            session?.Record("equipped", item.itemId);
            PpeFeedback.Instance?.Show(item.itemId, session?.Scenario);
        }
    }
}
