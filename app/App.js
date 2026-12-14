import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, StatusBar, BackHandler, Text, TouchableOpacity, ActivityIndicator, Linking, Platform, PermissionsAndroid } from 'react-native';
import { WebView } from 'react-native-webview';

const HOME = 'https://xiang97417.github.io/Ai/';

export default function App() {
  const webRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'android') {
      PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        PermissionsAndroid.PERMISSIONS.CAMERA,
      ]).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (webRef.current) {
        // 先讓網頁關抽屜/彈窗，沒有可關的再回上一頁
        webRef.current.injectJavaScript(`
          (function(){
            var drawer=document.getElementById('settingsDrawer');
            var backdrop=document.getElementById('drawerBackdrop');
            var open = drawer && (drawer.classList.contains('open') || getComputedStyle(drawer).transform !== 'none' && drawer.getBoundingClientRect().left < window.innerWidth - 10);
            var closeBtn=document.getElementById('closeDrawerBtn');
            if(open && closeBtn){ closeBtn.click(); window.ReactNativeWebView.postMessage('drawer-closed'); }
            else { window.ReactNativeWebView.postMessage('no-drawer'); }
          })(); true;
        `);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const onMessage = useCallback((e) => {
    if (e.nativeEvent.data === 'no-drawer') {
      if (canGoBack && webRef.current) webRef.current.goBack();
      else BackHandler.exitApp();
    }
  }, [canGoBack]);

  const retry = () => { setFailed(false); setLoading(true); setKey(k => k + 1); };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      {failed ? (
        <View style={styles.center}>
          <Text style={styles.emoji}>🎭</Text>
          <Text style={styles.title}>連不上劇場</Text>
          <Text style={styles.sub}>檢查一下網路，再試一次</Text>
          <TouchableOpacity style={styles.btn} onPress={retry}>
            <Text style={styles.btnText}>重新載入</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <WebView
          key={key}
          ref={webRef}
          source={{ uri: HOME }}
          style={styles.web}
          javaScriptEnabled
          domStorageEnabled
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          setSupportMultipleWindows={false}
          scalesPageToFit={false}
          textZoom={100}
          cacheEnabled
          androidLayerType="hardware"
          onMessage={onMessage}
          onNavigationStateChange={(s) => setCanGoBack(s.canGoBack)}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => { setFailed(true); setLoading(false); }}
          onHttpError={(e) => { if (e.nativeEvent.statusCode >= 500) { setFailed(true); setLoading(false); } }}
          onShouldStartLoadWithRequest={(req) => {
            const url = req.url || '';
            if (url.startsWith('https://xiang97417.github.io') || url.startsWith('about:') || url.startsWith('data:') || url.startsWith('blob:')) return true;
            if (url.startsWith('http://') || url.startsWith('https://')) {
              // API 請求（fetch/XHR）不走這裡；頂層導航到外部站開瀏覽器
              if (req.navigationType === 'click' || req.isTopFrame) { Linking.openURL(url).catch(() => {}); return false; }
              return true;
            }
            Linking.openURL(url).catch(() => {});
            return false;
          }}
          onPermissionRequest={(e) => { e.grant(e.resources); }}
        />
      )}
      {loading && !failed && (
        <View style={styles.loading} pointerEvents="none">
          <ActivityIndicator size="large" color="#ec4899" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f172a' },
  web: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emoji: { fontSize: 56, marginBottom: 16 },
  title: { color: '#f8fafc', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  sub: { color: '#94a3b8', fontSize: 14, marginBottom: 24 },
  btn: { backgroundColor: '#6366f1', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 999 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  loading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
