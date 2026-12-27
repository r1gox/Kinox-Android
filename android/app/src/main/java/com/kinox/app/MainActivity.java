package com.kinox.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.View;
import android.view.WindowManager;
import android.content.SharedPreferences;
import android.widget.EditText;
import android.widget.Toast;

public class MainActivity extends Activity {
    private WebView web;
    private SharedPreferences prefs;
    private static final String KEY_URL = "server_url";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
        prefs = getSharedPreferences("kinox", MODE_PRIVATE);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new AndroidBridge(), "KinoxAndroid");
        web.loadUrl("file:///android_asset/kinox/index.html");
    }

    private void askServer() {
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setHint("https://tu-servidor-kinox.com");
        new AlertDialog.Builder(this)
            .setTitle("Conectar Kinox")
            .setMessage("El catálogo guardado se puede abrir sin servidor. Para actualizar el catálogo y usar fichas y reproducción, introduce la dirección de tu servidor Kinox. Puedes hacerlo más tarde.")
            .setView(input)
            .setCancelable(false)
            .setPositiveButton("Guardar", (d, w) -> {
                String url = input.getText().toString().trim().replaceAll("/+$", "");
                if (!url.isEmpty() && (url.startsWith("https://") || url.startsWith("http://"))) {
                    prefs.edit().putString(KEY_URL, url).apply();
                    web.evaluateJavascript("window.dispatchEvent(new Event('kinox-server-changed'))", null);
                } else Toast.makeText(this, "Dirección no válida. Puedes configurarla después.", Toast.LENGTH_LONG).show();
            })
            .setNegativeButton("Ahora no", null).show();
    }

    public class AndroidBridge {
        @JavascriptInterface public String getServerUrl() { return prefs.getString(KEY_URL, ""); }
        @JavascriptInterface public void setServerUrl(String url) {
            String value = url == null ? "" : url.trim().replaceAll("/+$", "");
            if (value.startsWith("https://") || value.startsWith("http://") || value.isEmpty()) {
                prefs.edit().putString(KEY_URL, value).apply();
                runOnUiThread(() -> web.evaluateJavascript("window.dispatchEvent(new Event('kinox-server-changed'))", null));
            }
        }
        @JavascriptInterface public void configureServer() { runOnUiThread(MainActivity.this::askServer); }
    }

    @Override public void onBackPressed() {
        if (web != null) {
            web.evaluateJavascript("if(window.__kinox){window.__kinox.key(27);}", null);
        } else super.onBackPressed();
    }
}
