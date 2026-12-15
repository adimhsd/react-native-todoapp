import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Kunci penyimpanan, mirip nama file untuk menyimpan data.
const KUNCI = 'daftar-tugas';

const COLORS = {
  burgundy: '#800020',
  deepBurgundy: '#4A001F',
  burgundySoft: '#A63D57',
  background: '#F8F4F5',
  card: '#FFFFFF',
  textPrimary: '#2D1820',
  textSecondary: '#8C7880',
  success: '#3D8063',
  danger: '#C0394B',
  border: '#EAE0E3',
  softBurgundy: '#F5E9EC',
  softSuccess: '#E8F3EE',
  softDanger: '#FBECEE',
};

const FILTER_OPTIONS = [
  { key: 'semua', label: 'Semua' },
  { key: 'belum', label: 'Belum Selesai' },
  { key: 'selesai', label: 'Selesai' },
];

function TaskItem({ item, onToggle, onLongPress, onDelete }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  function handlePress() {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.97,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle(item.id);
  }

  return (
    <Animated.View style={[styles.itemCard, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.itemContent}
        onPress={handlePress}
        onLongPress={() => onLongPress(item)}
        delayLongPress={350}
        activeOpacity={0.75}
      >
        <View style={[styles.checkbox, item.selesai && styles.checkboxSelesai]}>
          {item.selesai && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <View style={styles.itemTextWrap}>
          <Text
            style={[styles.judulItem, item.selesai && styles.judulItemSelesai]}
            numberOfLines={3}
          >
            {item.judul}
          </Text>
          <Text style={styles.itemHint}>
            {item.selesai ? 'Selesai • Tahan untuk edit' : 'Belum selesai • Tahan untuk edit'}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tombolHapusItem}
        onPress={() => onDelete(item)}
        activeOpacity={0.7}
        accessibilityLabel={`Hapus ${item.judul}`}
      >
        <Text style={styles.teksHapusItem}>Hapus</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function App() {
  const [teks, setTeks] = useState(''); // isi kolom input
  const [tugas, setTugas] = useState([]); // daftar tugas (list of dict)
  const [siap, setSiap] = useState(false); // penanda: data lama sudah selesai dimuat
  const [filter, setFilter] = useState('semua'); // 'semua' | 'belum' | 'selesai'

  // State untuk modal edit judul tugas
  const [editItem, setEditItem] = useState(null);
  const [editTeks, setEditTeks] = useState('');
  const [editError, setEditError] = useState('');

  // Animasi progress bar
  const progressAnim = useRef(new Animated.Value(0)).current;

  // 1) Muat data tersimpan. [] di akhir artinya "jalankan sekali saat aplikasi dibuka".
  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) setTugas(JSON.parse(data));
      } catch (e) {
        console.log('Gagal memuat data', e);
      }
      setSiap(true);
    }
    muat();
  }, []);

  // 2) Simpan data setiap kali `tugas` berubah.
  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify(tugas)).catch((e) =>
      console.log('Gagal menyimpan data', e)
    );
  }, [tugas, siap]);

  const totalTugas = tugas.length;
  const sudahSelesai = tugas.filter((t) => t.selesai).length;
  const belumSelesai = totalTugas - sudahSelesai;
  const persentase = totalTugas === 0 ? 0 : Math.round((sudahSelesai / totalTugas) * 100);

  // Perbarui animasi progress bar saat persentase berubah
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: persentase,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [persentase, progressAnim]);

  function tambah() {
    const bersih = teks.trim();
    if (bersih === '') return;
    const baru = { id: Date.now().toString(), judul: bersih, selesai: false };
    setTugas([baru, ...tugas]);
    setTeks('');
  }

  function centang(id) {
    setTugas(tugas.map((t) => (t.id === id ? { ...t, selesai: !t.selesai } : t)));
  }

  function hapus(id) {
    setTugas(tugas.filter((t) => t.id !== id));
  }

  function konfirmasiHapus(item) {
    Alert.alert(
      'Konfirmasi Hapus',
      `Apakah Anda yakin ingin menghapus tugas "${item.judul}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => hapus(item.id),
        },
      ]
    );
  }

  function konfirmasiHapusSelesai() {
    if (sudahSelesai === 0) {
      Alert.alert(
        'Tidak Ada Tugas Selesai',
        'Saat ini tidak ada tugas yang berstatus selesai untuk dihapus.'
      );
      return;
    }

    Alert.alert(
      'Hapus Tugas Selesai',
      `Hapus ${sudahSelesai} tugas yang sudah selesai?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => setTugas(tugas.filter((t) => !t.selesai)),
        },
      ]
    );
  }

  function bukaEdit(item) {
    setEditItem(item);
    setEditTeks(item.judul);
    setEditError('');
  }

  function tutupEdit() {
    setEditItem(null);
    setEditTeks('');
    setEditError('');
  }

  function simpanEdit() {
    const bersih = editTeks.trim();
    if (bersih === '') {
      setEditError('Judul tugas tidak boleh kosong.');
      return;
    }
    setTugas(tugas.map((t) => (t.id === editItem.id ? { ...t, judul: bersih } : t)));
    tutupEdit();
  }

  const tugasTersaring = tugas.filter((t) => {
    if (filter === 'belum') return !t.selesai;
    if (filter === 'selesai') return t.selesai;
    return true;
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  function renderEmptyState() {
    if (tugas.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Text style={styles.emptyIcon}>✦</Text>
          </View>
          <Text style={styles.emptyTitle}>Belum ada tugas. Yuk, mulai produktif!</Text>
          <Text style={styles.emptySubtitle}>
            Tambahkan tugas pertamamu di kolom atas untuk mulai mengatur aktivitasmu.
          </Text>
        </View>
      );
    }

    const pesanFilter =
      filter === 'belum'
        ? 'Semua tugas sudah selesai!'
        : 'Belum ada tugas yang diselesaikan.';

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Text style={styles.emptyIcon}>{filter === 'belum' ? '✓' : '○'}</Text>
        </View>
        <Text style={styles.emptyTitle}>{pesanFilter}</Text>
        <Text style={styles.emptySubtitle}>
          Pilih filter "Semua" untuk melihat seluruh daftar tugas Anda.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header Modern Burgundy */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerTitle}>My Tasks</Text>
            <Text style={styles.headerSubtitle}>Stay productive, stay focused.</Text>
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{persentase}%</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        {/* Dashboard Ringkasan */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconWrap, { backgroundColor: COLORS.softBurgundy }]}>
              <Text style={[styles.summaryIcon, { color: COLORS.burgundy }]}>☰</Text>
            </View>
            <Text style={styles.summaryNumber}>{totalTugas}</Text>
            <Text style={styles.summaryLabel}>Total Tugas</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconWrap, { backgroundColor: '#FDF3E7' }]}>
              <Text style={[styles.summaryIcon, { color: COLORS.burgundySoft }]}>◔</Text>
            </View>
            <Text style={styles.summaryNumber}>{belumSelesai}</Text>
            <Text style={styles.summaryLabel}>Belum Selesai</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconWrap, { backgroundColor: COLORS.softSuccess }]}>
              <Text style={[styles.summaryIcon, { color: COLORS.success }]}>✓</Text>
            </View>
            <Text style={styles.summaryNumber}>{sudahSelesai}</Text>
            <Text style={styles.summaryLabel}>Selesai</Text>
          </View>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progres Penyelesaian</Text>
            <Text style={styles.progressPercent}>
              {sudahSelesai}/{totalTugas} ({persentase}%)
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
        </View>

        {/* Input & Tombol Tambah Tugas */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={teks}
            onChangeText={setTeks}
            placeholder="Tulis tugas baru..."
            placeholderTextColor={COLORS.textSecondary}
            onSubmitEditing={tambah}
            returnKeyType="done"
          />
          <TouchableOpacity
            style={styles.tombolTambah}
            onPress={tambah}
            activeOpacity={0.85}
            accessibilityLabel="Tambah tugas"
          >
            <Text style={styles.ikonTambah}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Tugas */}
        <View style={styles.filterRow}>
          {FILTER_OPTIONS.map((opt) => {
            const aktif = filter === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={[styles.filterButton, aktif && styles.filterButtonAktif]}
                onPress={() => setFilter(opt.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterText, aktif && styles.filterTextAktif]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Daftar Tugas */}
        <FlatList
          data={tugasTersaring}
          keyExtractor={(item) => item.id}
          contentContainerStyle={
            tugasTersaring.length === 0 ? styles.listEmptyGrow : styles.listContent
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          renderItem={({ item }) => (
            <TaskItem
              item={item}
              onToggle={centang}
              onLongPress={bukaEdit}
              onDelete={konfirmasiHapus}
            />
          )}
        />

        {/* Tombol Hapus yang Selesai */}
        <View style={styles.footerBar}>
          <TouchableOpacity
            style={styles.tombolHapusSelesai}
            onPress={konfirmasiHapusSelesai}
            activeOpacity={0.75}
          >
            <Text style={styles.teksHapusSelesai}>
              Hapus yang Selesai{sudahSelesai > 0 ? ` (${sudahSelesai})` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal Edit Judul Tugas */}
      <Modal
        visible={editItem !== null}
        transparent
        animationType="fade"
        onRequestClose={tutupEdit}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Judul Tugas</Text>
            <Text style={styles.modalSubtitle}>
              Ubah judul tugas di bawah ini lalu tekan Simpan.
            </Text>

            <TextInput
              style={[styles.modalInput, editError ? styles.modalInputError : null]}
              value={editTeks}
              onChangeText={(val) => {
                setEditTeks(val);
                if (editError && val.trim() !== '') setEditError('');
              }}
              placeholder="Judul tugas..."
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
              onSubmitEditing={simpanEdit}
              returnKeyType="done"
            />
            {editError ? <Text style={styles.errorText}>{editError}</Text> : null}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalBtnBatal}
                onPress={tutupEdit}
                activeOpacity={0.75}
              >
                <Text style={styles.modalBtnBatalText}>Batal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalBtnSimpan}
                onPress={simpanEdit}
                activeOpacity={0.85}
              >
                <Text style={styles.modalBtnSimpanText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const HEADER_TOP =
  Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 16 : 56;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.burgundy,
    paddingTop: HEADER_TOP,
    paddingBottom: 22,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.card,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#F2DCE2',
    marginTop: 4,
    fontWeight: '400',
  },
  headerBadge: {
    backgroundColor: COLORS.deepBurgundy,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.burgundySoft,
  },
  headerBadgeText: {
    color: COLORS.card,
    fontWeight: '700',
    fontSize: 14,
  },
  body: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  summaryIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  summaryIcon: {
    fontSize: 14,
    fontWeight: '700',
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  summaryLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.burgundy,
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.softBurgundy,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.burgundy,
    borderRadius: 99,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: COLORS.textPrimary,
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  tombolTambah: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.burgundy,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  ikonTambah: {
    color: COLORS.card,
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 30,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  filterButtonAktif: {
    backgroundColor: COLORS.burgundy,
    borderColor: COLORS.burgundy,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextAktif: {
    color: COLORS.card,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 12,
  },
  listEmptyGrow: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.burgundySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: COLORS.card,
  },
  checkboxSelesai: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  checkmark: {
    color: COLORS.card,
    fontSize: 14,
    fontWeight: '800',
  },
  itemTextWrap: {
    flex: 1,
  },
  judulItem: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  judulItemSelesai: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  itemHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  tombolHapusItem: {
    marginLeft: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.softDanger,
  },
  teksHapusItem: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.softBurgundy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyIcon: {
    fontSize: 28,
    color: COLORS.burgundy,
    fontWeight: '700',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  footerBar: {
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    alignItems: 'center',
  },
  tombolHapusSelesai: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.softDanger,
    borderWidth: 1,
    borderColor: '#F2C9CF',
    alignItems: 'center',
  },
  teksHapusSelesai: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(45, 24, 32, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: COLORS.deepBurgundy,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 14,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  modalInputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 18,
  },
  modalBtnBatal: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalBtnBatalText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 14,
  },
  modalBtnSimpan: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: COLORS.burgundy,
  },
  modalBtnSimpanText: {
    color: COLORS.card,
    fontWeight: '700',
    fontSize: 14,
  },
});
