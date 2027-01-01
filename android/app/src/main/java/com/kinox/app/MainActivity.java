package com.kinox.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.view.WindowManager;
import android.widget.Toast;
import android.content.res.AssetManager;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.IOException;

public class MainActivity extends Activity {
    static { System.loadLibrary("node"); System.loadLibrary("native-lib"); }
    private static volatile boolean nodeStarted = false;
    private WebView web;
    public native int startNodeWithArguments(String[] arguments);

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
        web = new WebView(this);
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient());
        web.getSettings().setUseWideViewPort(true);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Object() {
            @android.webkit.JavascriptInterface public void setVideo(boolean on) {
                runOnUiThread(() -> applyScreen(on));
            }
        }, "KinoxNative");
        applyScreen(false);
        startLocalNode();
    }

    private void startLocalNode() {
        if (nodeStarted) { waitForNodeAndLoad(); return; }
        nodeStarted = true;
        new Thread(() -> {
            try {
                File root = new File(getFilesDir(), "nodejs-project");
                copyAssetFolder(getAssets(), "nodejs-project", root);
                startNodeWithArguments(new String[]{"node", new File(root, "main.js").getAbsolutePath()});
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(this, "No se pudo iniciar el servicio local: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }, "kinox-node-runtime").start();
        waitForNodeAndLoad();
    }

    private void waitForNodeAndLoad() {
        new Thread(() -> {
            boolean ready = false;
            for (int i = 0; i < 80; i++) {
                try {
                    java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL("http://127.0.0.1:8765/health").openConnection();
                    c.setConnectTimeout(500); c.setReadTimeout(500);
                    ready = c.getResponseCode() == 200; c.disconnect();
                    if (ready) break;
                } catch (Exception ignored) {}
                try { Thread.sleep(250); } catch (InterruptedException ignored) {}
            }
            final boolean ok = ready;
            runOnUiThread(() -> {
                if (ok) web.loadUrl("file:///android_asset/kinox/index.html");
                else Toast.makeText(this, "El servicio local de Kinox no inició. Revisa la integración de Node.js Mobile.", Toast.LENGTH_LONG).show();
            });
        }, "kinox-local-health").start();
    }

    private static void copyAssetFolder(AssetManager assets, String from, File to) throws IOException {
        String[] children = assets.list(from);
        if (children == null || children.length == 0) {
            File parent = to.getParentFile(); if (parent != null) parent.mkdirs();
            try (InputStream in = assets.open(from); FileOutputStream out = new FileOutputStream(to)) {
                byte[] buffer = new byte[8192]; int n; while ((n = in.read(buffer)) > 0) out.write(buffer, 0, n);
            }
            return;
        }
        to.mkdirs();
        for (String child : children) copyAssetFolder(assets, from + "/" + child, new File(to, child));
    }

    private boolean video = false;

    private void applyScreen(boolean on) {
        video = on;
        setRequestedOrientation(on ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                                   : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        int flags = android.view.View.SYSTEM_UI_FLAG_LAYOUT_STABLE;
        if (on) flags |= android.view.View.SYSTEM_UI_FLAG_FULLSCREEN
                | android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
        getWindow().getDecorView().setSystemUiVisibility(flags);
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) applyScreen(video);
    }

    @Override protected void onPause() {
        web.evaluateJavascript("var v=document.getElementById('player-video'); if(v) v.pause();", null);
        web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.kinoxBack && window.kinoxBack())", used -> {
            if (!"true".equals(used)) finish();
        });
    }
}
