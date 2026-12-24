import { router, Stack } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../../constants/theme';
import { useParcels } from '../../services/parcels';

export default function MyLand() {
  const { parcels, loading, error, load } = useParcels();

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'My Land', headerBackButtonDisplayMode: 'minimal' }} />
      <FlatList
        style={{ backgroundColor: colors.green50 }}
        contentContainerStyle={styles.list}
        data={parcels}
        keyExtractor={(p) => String(p.id)}
        refreshing={loading}
        onRefresh={load}
        ListHeaderComponent={
          error ? <Text style={[styles.text, { color: colors.red }]} onPress={load}>{error} Tap to retry.</Text>
          : parcels.length ? <Text style={styles.text}>Parcels: {parcels.length}</Text> : undefined
        }
        ListEmptyComponent={!loading && !error ? <Text style={styles.text}>No parcels registered to you.</Text> : undefined}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push({ pathname: '/my-land/[id]', params: { id: item.id } })}>
            <Text style={styles.title}>Khasra {item.khasraNumber}</Text>
            <Text style={styles.text}>{item.district}</Text>
            <Text style={styles.text}>{item.area} {item.areaUnit}</Text>
          </Pressable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: 20, gap: 12 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 16, gap: 4, borderLeftWidth: 4, borderLeftColor: colors.green500 },
  title: { fontFamily: fonts.semibold, fontSize: 18, color: colors.green900 },
  text: { fontFamily: fonts.regular, color: colors.green700 },
});