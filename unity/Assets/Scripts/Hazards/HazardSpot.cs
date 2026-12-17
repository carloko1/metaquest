using MetaQuestEpp.Core;
using UnityEngine;

namespace MetaQuestEpp.Hazards
{
    // Un riesgo virtual colocado en la sala. El trabajador lo "senala" con un poke o ray
    // del Interaction SDK, que debe llamar a Identify() desde su evento When Select.
    public class HazardSpot : MonoBehaviour
    {
        public string hazardId;
        public GameObject highlightOnFound;
        public bool Found { get; private set; }

        public void Identify()
        {
            if (Found) return;
            Found = true;
            if (highlightOnFound) highlightOnFound.SetActive(true);
            TrainingSession.Current?.Record("identified", hazardId);
            HazardHuntModule.Instance?.OnHazardFound(this);
        }
    }
}
