using System.Collections;
using System.IO;
using Newtonsoft.Json;
using UnityEngine;
using UnityEngine.Networking;

namespace MetaQuestEpp.Core
{
    // Carga un escenario desde StreamingAssets (en Android vive dentro del APK, por eso UnityWebRequest).
    public static class ScenarioLoader
    {
        public static IEnumerator LoadLocal(string code, System.Action<ScenarioDefinition> onLoaded)
        {
            string path = Path.Combine(Application.streamingAssetsPath, "scenarios", code + ".json");
            using var req = UnityWebRequest.Get(path);
            yield return req.SendWebRequest();
            if (req.result != UnityWebRequest.Result.Success)
            {
                Debug.LogError($"No se pudo cargar escenario {code}: {req.error}");
                onLoaded?.Invoke(null);
                yield break;
            }
            onLoaded?.Invoke(JsonConvert.DeserializeObject<ScenarioDefinition>(req.downloadHandler.text));
        }
    }
}
