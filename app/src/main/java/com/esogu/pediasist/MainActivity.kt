package com.esogu.pediasist

import android.os.Bundle
import android.content.Intent
import android.graphics.pdf.PdfDocument
import android.graphics.Paint
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebChromeClient
import android.webkit.JsResult
import android.webkit.JsPromptResult
import androidx.appcompat.app.AlertDialog
import android.widget.EditText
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
        // Required for the confirmation, preview and profile input dialogs used by
        // the offline WebView interface.
        webView.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(view: WebView?, url: String?, message: String?, result: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(message ?: "").setPositiveButton("Tamam") { _, _ -> result.confirm() }.setOnCancelListener { result.cancel() }.show()
                return true
            }
            override fun onJsConfirm(view: WebView?, url: String?, message: String?, result: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(message ?: "").setNegativeButton("İptal") { _, _ -> result.cancel() }.setPositiveButton("Onayla") { _, _ -> result.confirm() }.setOnCancelListener { result.cancel() }.show()
                return true
            }
            override fun onJsPrompt(view: WebView?, url: String?, message: String?, defaultValue: String?, result: JsPromptResult): Boolean {
                val input = EditText(this@MainActivity).apply { setText(defaultValue ?: ""); setSelection(text.length) }
                AlertDialog.Builder(this@MainActivity).setMessage(message ?: "").setView(input).setNegativeButton("İptal") { _, _ -> result.cancel() }.setPositiveButton("Devam") { _, _ -> result.confirm(input.text.toString()) }.setOnCancelListener { result.cancel() }.show()
                return true
            }
        }
        webView.addJavascriptInterface(ShareBridge(), "AndroidShare")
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

    inner class ShareBridge {
        @JavascriptInterface fun shareText(title: String, text: String) { runOnUiThread {
            startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type="text/plain"; putExtra(Intent.EXTRA_TITLE,title); putExtra(Intent.EXTRA_TEXT,text) }, "Paylaş"))
        }}
        @JavascriptInterface fun sharePdf(title: String, text: String) { runOnUiThread {
            try {
                val doc=PdfDocument(); val page=doc.startPage(PdfDocument.PageInfo.Builder(595,842,1).create()); val canvas=page.canvas; val paint=Paint().apply{ textSize=12f; color=android.graphics.Color.BLACK }; var y=48f
                text.lines().forEach { line -> line.chunked(78).forEach { part -> if(y>800){ return@forEach }; canvas.drawText(part,36f,y,paint); y+=17f } }; doc.finishPage(page)
                val file=java.io.File(cacheDir,"PediAsist_Paylasim.pdf"); java.io.FileOutputStream(file).use{doc.writeTo(it)}; doc.close()
                val uri=androidx.core.content.FileProvider.getUriForFile(this@MainActivity,"${applicationContext.packageName}.fileprovider",file)
                startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type="application/pdf"; putExtra(Intent.EXTRA_STREAM,uri); addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION) }, "PDF paylaş"))
            } catch(e:Exception){ webView.evaluateJavascript("window.showToast && showToast('PDF oluşturulamadı. Tekrar deneyin.');",null) }
        }}
    }
}
