import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {getAuth, signOut} from '@react-native-firebase/auth';
import {collection, doc, getDocs, getDoc, getFirestore} from '@react-native-firebase/firestore';
import {useNavigation} from '@react-navigation/native';

const {width} = Dimensions.get('window');
const BRAND = '#0B5D1E';

export const CustomerProfile = () => {
  const navigation = useNavigation<any>();
  const [userData, setUserData] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const user = getAuth().currentUser;
        if (!user) return;
        const db = getFirestore();
        const [userSnap, addrSnap] = await Promise.all([
          getDoc(doc(db, 'Users', user.uid)),
          getDocs(collection(doc(db, 'Users', user.uid), 'addresses')),
        ]);
        setUserData({...userSnap.data(), email: user.email});
        setAddresses(addrSnap.docs.map(d => ({id: d.id, ...d.data()})));
      } catch (e) {
        console.log(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={BRAND} />
      </View>
    );
  }

  const initial = userData?.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{userData?.name || 'User'}</Text>
        <Text style={styles.email}>{userData?.email || ''}</Text>
      </View>

      {/* Info Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account Info</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{userData?.name || '—'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{userData?.email || '—'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Role</Text>
          <Text style={styles.value}>{userData?.role || '—'}</Text>
        </View>
      </View>

      {/* Addresses */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Saved Addresses</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AddAddress')}>
            <Text style={styles.addBtn}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {addresses.length === 0 ? (
          <Text style={styles.empty}>No addresses saved yet.</Text>
        ) : (
          addresses.map((adrs, i) => (
            <View key={adrs.id}>
              {i > 0 && <View style={styles.divider} />}
              <View style={styles.addrRow}>
                <View style={styles.addrIcon}>
                  <Text>📍</Text>
                </View>
                <View style={{flex: 1}}>
                  <Text style={styles.addrType}>{adrs.type}</Text>
                  <Text style={styles.addrText}>{adrs.building}</Text>
                  <Text style={styles.addrText}>{adrs.area}, {adrs.city}</Text>
                  <Text style={styles.addrText}>{adrs.pincode}</Text>
                  <Text style={styles.addrPhone}>📞 {adrs.phone}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={() => signOut(getAuth())}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={{height: 40}} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F8F4', paddingHorizontal: 20},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  avatarSection: {alignItems: 'center', paddingTop: width * 0.1, marginBottom: 24},
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {color: '#fff', fontSize: 32, fontWeight: '700'},
  name: {fontSize: width * 0.055, fontWeight: '700', color: '#14231A'},
  email: {fontSize: width * 0.035, color: '#566359', marginTop: 4},
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#DCE6DD',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {fontSize: width * 0.042, fontWeight: '700', color: '#14231A', marginBottom: 14},
  row: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6},
  label: {fontSize: width * 0.035, color: '#566359'},
  value: {fontSize: width * 0.035, fontWeight: '600', color: '#14231A'},
  divider: {height: 1, backgroundColor: '#F0F4F0', marginVertical: 4},
  addBtn: {fontSize: width * 0.035, color: BRAND, fontWeight: '700'},
  empty: {color: '#888', fontSize: width * 0.034, textAlign: 'center', paddingVertical: 10},
  addrRow: {flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10},
  addrIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E3F1E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addrType: {fontSize: width * 0.036, fontWeight: '700', color: '#14231A', marginBottom: 3},
  addrText: {fontSize: width * 0.032, color: '#555', marginBottom: 2},
  addrPhone: {fontSize: width * 0.032, color: '#555', marginTop: 3},
  logoutBtn: {
    borderWidth: 1,
    borderColor: '#B3261E',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  logoutText: {color: '#B3261E', fontWeight: '700', fontSize: width * 0.038},
});
