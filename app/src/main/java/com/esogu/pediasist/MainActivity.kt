package com.esogu.pediasist

import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webview)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.allowFileAccess = true
        webView.webViewClient = WebViewClient()
        webView.loadUrl("file:///android_asset/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    """(function () {
                        var detailModal = document.getElementById('detailModal');
                        if (detailModal && detailModal.classList.contains('show') && typeof closeDetailModal === 'function') {
                            closeDetailModal();
                            return 'handled';
                        }
                        if (document.querySelector('.bottom-sheet.show') && typeof closeSheet === 'function') {
                            closeSheet();
                            return 'handled';
                        }
                        if (window.PediAsistState && PediAsistState.get('currentScreen') !== 'home' && typeof goBack === 'function') {
                            goBack('home');
                            return 'handled';
                        }
                        return 'home';
                    }())"""
                ) { result ->
                    if (result != "\"handled\"") finish()
                }
            }
        })
    }
}
