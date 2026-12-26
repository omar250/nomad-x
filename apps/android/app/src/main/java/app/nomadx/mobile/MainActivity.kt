package app.nomadx.mobile

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Night = Color(0xFF0B1423)
private val Panel = Color(0xFF17253A)
private val Accent = Color(0xFFA79EFF)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { NomadXApp() }
    }
}

private data class WorkspaceModule(val title: String, val description: String)

@Composable
private fun NomadXApp() {
    val modules = listOf(
        WorkspaceModule("AI workspace", "Ask, explore and organize ideas"),
        WorkspaceModule("My documents", "Your personal knowledge base"),
        WorkspaceModule("Knowledge library", "A library designed for offline use"),
        WorkspaceModule("Learning space", "Courses, progress and study tools"),
        WorkspaceModule("Maps & discovery", "Explore saved places and resources"),
        WorkspaceModule("Connected tools", "Your available services"),
    )

    MaterialTheme {
        Surface(modifier = Modifier.fillMaxSize(), color = Night, contentColor = Color(0xFFEAF0FA)) {
            Column(modifier = Modifier.fillMaxSize().padding(22.dp)) {
                Text("NOMAD X", color = Accent, fontSize = 13.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                Spacer(Modifier.height(34.dp))
                Text("A world of knowledge.", fontSize = 29.sp, fontWeight = FontWeight.Bold)
                Text("One space.", color = Accent, fontSize = 29.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(10.dp))
                Text("Your personal knowledge and learning space.", color = Color(0xFF9BAAC0), fontSize = 14.sp)
                Spacer(Modifier.height(28.dp))
                Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("YOUR WORKSPACE", color = Color(0xFF9BAAC0), fontSize = 11.sp, letterSpacing = 1.sp)
                    Text("FOUNDATION", color = Accent, fontSize = 10.sp)
                }
                Spacer(Modifier.height(14.dp))
                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    contentPadding = PaddingValues(bottom = 18.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    items(modules) { module ->
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(Panel, RoundedCornerShape(16.dp))
                                .padding(15.dp)
                        ) {
                            Text(module.title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                            Spacer(Modifier.height(8.dp))
                            Text(module.description, fontSize = 11.sp, color = Color(0xFF9BAAC0), lineHeight = 16.sp)
                        }
                    }
                }
            }
        }
    }
}
