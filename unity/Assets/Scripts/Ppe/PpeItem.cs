using UnityEngine;

namespace MetaQuestEpp.Ppe
{
    // Un elemento de EPP agarrable. Requiere en el mismo GameObject un Grabbable +
    // HandGrabInteractable del Meta Interaction SDK (configurar en el prefab).
    public class PpeItem : MonoBehaviour
    {
        [Tooltip("Debe coincidir con los ids del escenario: casco, lentes, guantes, etc.")]
        public string itemId;

        [Tooltip("Zona del cuerpo donde se equipa.")]
        public BodySlot slot;

        public bool IsEquipped { get; private set; }

        public void MarkEquipped(Transform anchor)
        {
            IsEquipped = true;
            transform.SetParent(anchor, worldPositionStays: false);
            transform.localPosition = Vector3.zero;
            transform.localRotation = Quaternion.identity;
        }
    }

    public enum BodySlot { Head, Eyes, Ears, Face, Torso, Hands, Harness }
}
