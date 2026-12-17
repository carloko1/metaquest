using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Text;
using Newtonsoft.Json;
using MetaQuestEpp.Core;
using UnityEngine;
using UnityEngine.Networking;

namespace MetaQuestEpp.Net
{
    // Cliente de la API. Los resultados se guardan primero en disco (cola offline) y luego se envian.
    // La API es idempotente por client_session_id, asi que reintentar es seguro.
    public class ApiClient : MonoBehaviour
    {
        public string baseUrl = "http://192.168.1.10:4000";   // cambiar por la URL real
        const string TokenKey = "mq_device_token";

        string QueueDir => Path.Combine(Application.persistentDataPath, "outbox");
        string Token => PlayerPrefs.GetString(TokenKey, "");
        public bool IsPaired => !string.IsNullOrEmpty(Token);

        void Start()
        {
            Directory.CreateDirectory(QueueDir);
            if (TrainingSession.Current != null) TrainingSession.Current.Completed += Enqueue;
            InvokeRepeating(nameof(FlushQueue), 5f, 60f);
        }

        public IEnumerator Pair(string code, System.Action<bool> done)
        {
            var body = JsonConvert.SerializeObject(new { code, device_name = SystemInfo.deviceName });
            using var req = Json("POST", "/v1/devices/pair", body, auth: false);
            yield return req.SendWebRequest();
            bool ok = req.result == UnityWebRequest.Result.Success;
            if (ok)
            {
                var res = JsonConvert.DeserializeObject<Dictionary<string, string>>(req.downloadHandler.text);
                PlayerPrefs.SetString(TokenKey, res["token"]);
                PlayerPrefs.Save();
            }
            done?.Invoke(ok);
        }

        void Enqueue(SessionResult result)
        {
            File.WriteAllText(Path.Combine(QueueDir, result.client_session_id + ".json"), JsonConvert.SerializeObject(result));
            FlushQueue();
        }

        void FlushQueue()
        {
            if (!IsPaired) return;
            foreach (var file in Directory.GetFiles(QueueDir, "*.json")) StartCoroutine(Send(file));
        }

        IEnumerator Send(string file)
        {
            using var req = Json("POST", "/v1/sessions", File.ReadAllText(file), auth: true);
            yield return req.SendWebRequest();
            long code = req.responseCode;
            if (code == 200 || code == 201 || code == 422) // 422 = dato invalido, no reintentar
            {
                File.Delete(file);
                Debug.Log($"Sesion enviada ({code}): {req.downloadHandler.text}");
            }
            else Debug.LogWarning($"Reintento pendiente ({code}): {req.error}");
        }

        UnityWebRequest Json(string method, string path, string body, bool auth)
        {
            var req = new UnityWebRequest(baseUrl + path, method)
            {
                uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(body)),
                downloadHandler = new DownloadHandlerBuffer(),
            };
            req.SetRequestHeader("Content-Type", "application/json");
            if (auth) req.SetRequestHeader("Authorization", "Bearer " + Token);
            return req;
        }
    }
}
