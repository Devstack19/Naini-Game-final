package in.lakerun;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;
public final class Main extends Activity {
 private WebView web;
 private void immersive(){
  getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)immersive();}
 public void onCreate(Bundle b){
  super.onCreate(b);immersive();
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  web=new WebView(this);web.setBackgroundColor(0xff102725);
  web.setOverScrollMode(View.OVER_SCROLL_NEVER);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String p=r.getUrl().getPath();
    if("game.local".equals(r.getUrl().getHost()) && p!=null && p.matches("/[a-zA-Z0-9_.-]+")){
     String mime=p.endsWith(".js")?"application/javascript":p.endsWith(".html")?"text/html":p.endsWith(".png")?"image/png":p.endsWith(".jpg")?"image/jpeg":p.endsWith(".webp")?"image/webp":p.endsWith(".json")?"application/json":"application/octet-stream";
     try{return new WebResourceResponse(mime,null,getAssets().open(p.substring(1)));}catch(IOException e){android.util.Log.e("NainiRun",p);}
    }
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onConsoleMessage(ConsoleMessage m){android.util.Log.i("NainiRun",m.message()+" L"+m.lineNumber());return true;}
  });
  setContentView(web);web.loadUrl("https://game.local/index.html");
 }
 public void onBackPressed(){web.evaluateJavascript("window.pauseGame?.()",null);}
 protected void onPause(){web.evaluateJavascript("window.pauseGame?.(true)",null);web.onPause();super.onPause();}
 protected void onResume(){super.onResume();web.onResume();immersive();}
 protected void onDestroy(){web.destroy();super.onDestroy();}
}

