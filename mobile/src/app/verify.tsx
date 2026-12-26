import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { extractHash, verifyHash, VerifyResult } from '../services/verify';

type State =
  | { status: 'scanning' }
  | { status: 'loading' }
  | { status: 'done'; result: VerifyResult }
  | { status: 'invalid' }
  | { status: 'error'; hash: string; message: string };

export default function Verify() {
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<State>({ status: 'scanning' });
  const locked = useRef(false); 

  async function check(hash: string) {
    setState({ status: 'loading' });
    try {
      setState({ status: 'done', result: await verifyHash(hash) });
    } catch (e) {
      setState({ status: 'error', hash, message: e instanceof Error ? e.message : 'Unknown error' });
    }
  }

  function onScan({ data }: { data: string }) {
    if (locked.current) return;
    locked.current = true;
    const hash = extractHash(data);
    if (hash) check(hash);
    else setState({ status: 'invalid' });
  }

  function scanAgain() {
    locked.current = false;
    setState({ status: 'scanning' });
  }

  function content() {
    if (!permission) return <ActivityIndicator color={colors.green500} />;

    if (!permission.granted) {
      return (
        <View style={styles.center}>
          <Text style={styles.text}>Camera access is needed to scan the QR code.</Text>
          <Button
            title={permission.canAskAgain ? 'Allow camera' : 'Open settings'}
            onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
          />
        </View>
      );
    }

    if (state.status === 'scanning') {
      return (
        <View style={styles.center}>
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={onScan}
          />
          <Text style={styles.text}>Point the camera at a land record QR code</Text>
        </View>
      );
    }

    if (state.status === 'loading') {
      return <ActivityIndicator size="large" color={colors.green500} />;
    }

    if (state.status === 'invalid') {
      return (
        <View style={styles.center}>
          <Text style={styles.text}>This is not a land record QR code.</Text>
          <Button title="Scan again" onPress={scanAgain} />
        </View>
      );
    }

    if (state.status === 'error') {
      return (
        <View style={styles.center}>
          <Text style={styles.text}>Couldn’t check this record. {state.message}</Text>
          <Button title="Retry" onPress={() => check(state.hash)} />
          <Button title="Scan again" onPress={scanAgain} />
        </View>
      );
    }

    const { result } = state;
    if (result.reason) {
      return (
        <View style={styles.center}>
          <Text style={styles.text}>
            {result.reason === 'HASH_NOT_FOUND' ? 'No record found for this code.' : 'Parcel record not found.'}
          </Text>
          <Button title="Scan again" onPress={scanAgain} />
        </View>
      );
    }
    const rows = [
      ['Owner CNIC', result.ownerCnic],
      ['Khasra Number', result.khasraNumber],
      ['Khata Number', result.khataNumber],
      ['Khewat Number', result.khewatNumber],
      ['Mauza', result.mauza],
      ['Tehsil', result.tehsil],
      ['District', result.district],
      ['Area', [result.area, result.areaUnit].filter((v) => v != null).join(' ')],
      ['Land use', result.landUse],
    ];

    return (
      <View style={styles.center}>
        <Text style={[styles.badge, { backgroundColor: result.verified ? colors.green700 : colors.red }]}>
          {result.verified ? 'Verified' : 'Not verified'}
        </Text>

        {!result.verified && (
          <Text style={styles.text}>The details below failed verification, don’t rely on them.</Text>
        )}
        
        <View style={styles.card}>
          {rows.map(([label, value]) => (
            <View key={label}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value || 'Not available'}</Text>
            </View>
          ))}
        </View>
        <Button title="Scan again" onPress={scanAgain} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{ headerShown: true, title: 'Verify', headerTintColor: colors.green900,
          headerStyle: { backgroundColor: colors.green100 } }}
      />
      <ScrollView style={styles.screen} contentContainerStyle={styles.body}>
        {content()}
      </ScrollView>
    </>
  );
}

function Button({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.green50 },
  body: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 100 },
  center: { alignItems: 'center', gap: 16 },
  camera: { width: '100%', aspectRatio: 1 },
  text: { fontFamily: fonts.regular, fontSize: 16, color: colors.green900, textAlign: 'center' },
  badge: { fontFamily: fonts.semibold, fontSize: 20, color: colors.white, paddingHorizontal: 24, paddingVertical: 10 },
  card: { alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: 8, padding: 16, gap: 12 },
  label: { fontFamily: fonts.regular, fontSize: 13, color: colors.green700 },
  value: { fontFamily: fonts.semibold, fontSize: 16, color: colors.green900 },
  button: { backgroundColor: colors.green500, borderRadius: 8, paddingHorizontal: 24, paddingVertical: 12 },
  buttonText: { fontFamily: fonts.semibold, fontSize: 16, color: colors.white },
});