package app.nomadx.mobile

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private val Night = Color(0xFF0B1423)
private val Panel = Color(0xFF17253A)
private val Accent = Color.White
private val Muted = Color.White

private data class ChatItem(val role: String, val content: String)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { NomadXApp() }
    }
}

@Composable
private fun NomadXApp() {
    var apiUrl by rememberSaveable { mutableStateOf("https://nomad-x-api.vercel.app") }
    var draft by rememberSaveable { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }
    val messages = remember { mutableStateListOf<ChatItem>() }
    val scope = rememberCoroutineScope()

    MaterialTheme {
        Surface(modifier = Modifier.fillMaxSize(), color = Night, contentColor = Color(0xFFEAF0FA)) {
            Column(modifier = Modifier.fillMaxSize().padding(horizontal = 18.dp, vertical = 20.dp)) {
                Text("NOMAD X", color = Accent, fontSize = 13.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                Spacer(Modifier.height(18.dp))
                Text("Your knowledge.", fontSize = 28.sp, fontWeight = FontWeight.Bold)
                Text("One connected space.", color = Accent, fontSize = 25.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(7.dp))
                Text("Connected to NOMAD X AI · Gemini 3.8 Flash", color = Color.White, fontSize = 12.sp)
                Spacer(Modifier.height(16.dp))

                OutlinedTextField(
                    value = apiUrl,
                    onValueChange = { apiUrl = it },
                    readOnly = true,
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("NOMAD X API URL", color = Color.White) },
                    placeholder = { Text("https://nomad-x-api.vercel.app", color = Color.White.copy(alpha = 0.7f)) },
                    textStyle = androidx.compose.ui.text.TextStyle(color = Color.White),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri),
                )
                Text("Server address is prefilled and saved. You do not need to change it.", color = Color.White, fontSize = 10.sp, modifier = Modifier.padding(top = 5.dp))

                Spacer(Modifier.height(14.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("AI CONVERSATION", color = Muted, fontSize = 10.sp, letterSpacing = 1.3.sp)
                    TextButton(onClick = { messages.clear(); error = "" }, enabled = messages.isNotEmpty() && !busy) {
                        Text("Clear", color = Accent, fontSize = 11.sp)
                    }
                }

                Card(
                    modifier = Modifier.weight(1f).fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = Panel),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    if (messages.isEmpty()) {
                        Column(modifier = Modifier.fillMaxSize().padding(18.dp), verticalArrangement = Arrangement.Center) {
                            Text("Start a conversation", color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                            Spacer(Modifier.height(8.dp))
                            Text("Ask questions, explore ideas, or get help learning something new. Your provider key stays on the server.", color = Muted, fontSize = 12.sp, lineHeight = 18.sp)
                        }
                    } else {
                        LazyColumn(modifier = Modifier.fillMaxSize().padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(messages) { item ->
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(if (item.role == "user") Color(0xFF292B52) else Color(0xFF0F1B2D), RoundedCornerShape(12.dp))
                                        .padding(12.dp)
                                ) {
                                    Text(if (item.role == "user") "YOU" else "NOMAD AI", color = Accent, fontSize = 9.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                                    Spacer(Modifier.height(5.dp))
                                    Text(item.content, color = Color(0xFFE1E9F5), fontSize = 12.sp, lineHeight = 18.sp)
                                }
                            }
                            if (busy) item { Text("NOMAD AI is thinking…", color = Muted, fontSize = 11.sp) }
                        }
                    }
                }

                if (error.isNotBlank()) {
                    Text(error, color = Color(0xFFFFA6A6), fontSize = 11.sp, modifier = Modifier.padding(top = 8.dp))
                }
                Spacer(Modifier.height(10.dp))
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Ask NOMAD AI…", color = Color.White.copy(alpha = 0.7f)) },
                    textStyle = androidx.compose.ui.text.TextStyle(color = Color.White),
                    enabled = !busy,
                    maxLines = 4,
                )
                Spacer(Modifier.height(8.dp))
                Button(
                    onClick = {
                        val question = draft.trim()
                        val base = apiUrl.trim().trimEnd('/')
                        if (question.isNotEmpty() && !busy) {
                            if (!base.startsWith("https://")) {
                                error = "Enter a valid HTTPS API URL first."
                            } else {
                                messages.add(ChatItem("user", question))
                                draft = ""
                                error = ""
                                busy = true
                                scope.launch {
                                    try {
                                        val answer = withContext(Dispatchers.IO) {
                                            requestAiAnswer(base, messages.toList())
                                        }
                                        messages.add(ChatItem("assistant", answer))
                                    } catch (exception: Exception) {
                                        error = exception.message ?: "Could not reach the NOMAD X API."
                                    } finally {
                                        busy = false
                                    }
                                }
                            }
                        }
                    },
                    enabled = !busy && draft.isNotBlank(),
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = Accent, contentColor = Night),
                ) {
                    Text(if (busy) "Connecting…" else "Send message", fontWeight = FontWeight.Bold)
                }
                Spacer(Modifier.height(4.dp))
                Text("NOMAD X · Private-by-design foundations", color = Muted, fontSize = 9.sp)
            }
        }
    }
}

private fun requestAiAnswer(baseUrl: String, chat: List<ChatItem>): String {
    val connection = (URL("$baseUrl/api/v1/ai/chat").openConnection() as HttpURLConnection)
    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 10_000
        connection.readTimeout = 50_000
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
        val messageArray = JSONArray()
        chat.takeLast(30).forEach { item ->
            messageArray.put(JSONObject().put("role", item.role).put("content", item.content))
        }
        val payload = JSONObject().put("messages", messageArray).toString()
        connection.outputStream.use { it.write(payload.toByteArray(Charsets.UTF_8)) }
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val responseText = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
        val response = JSONObject(responseText.ifBlank { "{}" })
        if (status !in 200..299) {
            throw IllegalStateException(response.optString("message", "API request failed (HTTP $status)."))
        }
        val message = response.optJSONObject("message")
        val answer = message?.optString("content").orEmpty()
        if (answer.isBlank()) throw IllegalStateException("The AI provider returned an empty response.")
        return answer
    } finally {
        connection.disconnect()
    }
}
