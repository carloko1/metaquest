using Meta.XR.MRUtilityKit;
using MetaQuestEpp.Ppe;
using UnityEngine;

namespace MetaQuestEpp.Hazards
{
    // Busca una mesa real en el escaneo de la sala (Scene API via MR Utility Kit) y la usa como
    // superficie para los items de EPP. Si no hay mesa, usa un punto frente al usuario.
    public class TableSurfaceFinder : MonoBehaviour
    {
        public PpeDonningModule ppeModule;
        public Transform fallbackAnchor;

        public void OnSceneLoaded()   // conectar al evento "Scene Loaded" del componente MRUK
        {
            var room = MRUK.Instance.GetCurrentRoom();
            Transform surface = fallbackAnchor;
            if (room != null)
            {
                foreach (var anchor in room.Anchors)
                {
                    if (anchor.HasAnyLabel(MRUKAnchor.SceneLabels.TABLE)) { surface = anchor.transform; break; }
                }
            }
            ppeModule.spawnSurface = surface;
        }
    }
}
