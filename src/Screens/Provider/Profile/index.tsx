import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useEffect, useState} from 'react';
import {
  doc,
  getDoc,
  getFirestore,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';
import {getAuth, signOut} from '@react-native-firebase/auth';
import {useNavigation} from '@react-navigation/native';

const {width, height} = Dimensions.get('window');

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const TINT = '#E3F1E5';

const SERVICE_OPTIONS = [
  'Electrician',
  'Plumber',
  'Ac & Appliance',
  'Bathroom & Kitchen Cleaning',
  'Saloon',
];

const CLOUD_NAME = 'nlhmnizl';
const UPLOAD_PRESET = 'localloop_images';
const DANGER = '#B3261E';

export const profile = () => {
  const navigation = useNavigation<any>();

  const [profileImage, setProfileImage] = useState('');
  const [idUri, setIdUri] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // saved data from Firestore (null if no details yet)
  const [userData, setUserData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ---------- helpers ----------
  const fillFields = (data: any) => {
    setPhone(data?.phone || '');
    setAddress(data?.address || '');
    setServiceName(data?.serviceName || '');
    setProfileImage(data?.profileImage || '');
    setIdUri(data?.idUri || '');
  };

  const isRemoteUrl = (uri: string) => uri.startsWith('http');

  const openGallery = (type: 'profile' | 'id') => {
    launchImageLibrary({mediaType: 'photo', quality: 0.5}, response => {
      if (response.didCancel) {
        console.log('user Cancelled');
      } else if (response.errorCode) {
        console.log('error while picking image');
      } else {
        const uri = response.assets?.[0]?.uri || '';
        if (type === 'profile') {
          setProfileImage(uri);
        } else {
          setIdUri(uri);
        }
      }
    });
  };

  const uploadImage = async (
    uri: string,
    userId: string,
    type: 'profile' | 'id',
  ): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        type: 'image/jpeg',
        name: `${type}_${Date.now()}.jpg`,
      } as any);
      formData.append('upload_preset', UPLOAD_PRESET);
      formData.append('folder', `providerImages/${userId}`);
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {method: 'POST', body: formData},
      );
      const result = await response.json();
      if (!response.ok) {
        console.log('Cloudinary error:', result);
        throw new Error(result?.error?.message || 'Cloudinary upload failed');
      }
      return result.secure_url;
    } catch (error: any) {
      console.log('Upload error:', error?.message);
      throw error;
    }
  };

  // ---------- fetch ----------
  const providerDetails = async () => {
    try {
      const user = getAuth().currentUser;
      if (!user) {
        setLoading(false);
        return;
      }
      const db = getFirestore();
      const docRef = doc(db, 'Users', user.uid, 'providerdetails', 'details');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        fillFields(data);
        setIsEditing(false);
      } else {
        setUserData(null);
      }
    } catch (error) {
      console.log('Error fetching provider details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    providerDetails();
  }, []);

  // ---------- ADD (first time) ----------
  const handleAdd = async () => {
    if (
      !phone.trim() ||
      !address.trim() ||
      !serviceName.trim() ||
      !profileImage ||
      !idUri
    ) {
      Alert.alert('Please fill all the fields');
      return;
    }

    try {
      setSaving(true);

      const user = getAuth().currentUser;
      if (!user) {
        Alert.alert('User not logged in');
        return;
      }

      const db = getFirestore();

      const [profileImageURL, idImageURL] = await Promise.all([
        uploadImage(profileImage, user.uid, 'profile'),
        uploadImage(idUri, user.uid, 'id'),
      ]);

      await setDoc(
        doc(db, 'Users', user.uid, 'providerdetails', 'details'),
        {
          userName: user.displayName || '',
          phone: phone.trim(),
          address: address.trim(),
          serviceName: serviceName.trim(),
          profileImage: profileImageURL,
          idUri: idImageURL,
          userId: user.uid,
        },
        {merge: true},
      );

      Alert.alert('Success', 'Provider details added successfully');
      navigation.navigate('ProviderHome');
    } catch (error: any) {
      console.log('Error saving provider details:', error?.code, error?.message);
      Alert.alert('Error', 'Unable to save provider details');
    } finally {
      setSaving(false);
    }
  };
  const handleLogout = async () => {
    try {
      await signOut(getAuth());
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  // ---------- EDIT / UPDATE ----------
  const handleUpdate = async () => {
    if (!phone || !address || !serviceName || !profileImage || !idUri) {
      Alert.alert('Please fill all the fields');
      return;
    }

    try {
      setSaving(true);
      const user = getAuth().currentUser;
      if (!user) {
        Alert.alert('User not logged in');
        return;
      }

      const db = getFirestore();

      // Upload only if the user picked a NEW image (local uri)
      const profileImageURL = isRemoteUrl(profileImage)
        ? profileImage
        : await uploadImage(profileImage, user.uid, 'profile');

      const idImageURL = isRemoteUrl(idUri)
        ? idUri
        : await uploadImage(idUri, user.uid, 'id');

      await updateDoc(doc(db, 'Users', user.uid, 'providerdetails', 'details'), {
        phone,
        address,
        serviceName,
        profileImage: profileImageURL,
        idUri: idImageURL,
      });

      Alert.alert('Success', 'Profile updated successfully');
      await providerDetails();
      setIsEditing(false);
    } catch (error) {
      console.log('Error updating provider details:', error);
      Alert.alert('Error', 'Unable to update provider details');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    fillFields(userData);
    setIsEditing(false);
  };

  // ---------- UI ----------
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={BRAND} />
      </View>
    );
  }

  const showDetails = !!userData && !isEditing;
  const providerName = userData?.userName || 'Provider';

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        {showDetails ? (
          // ================= DETAILS VIEW =================
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroCircle} />
              {userData.profileImage ? (
                <Image
                  source={{uri: userData.profileImage}}
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarInitial}>
                    {String(providerName).charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={styles.heroName}>{providerName}</Text>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipText}>{userData.serviceName}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{userData.phone}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{userData.address}</Text>
              </View>
            </View>
          </>
        ) : (
          // ================= ADD / EDIT FORM =================
          <>
            <Text style={styles.eyebrow}>PROVIDER PROFILE</Text>
            <Text style={styles.title}>
              {userData ? 'Edit your details' : 'Add your details'}
            </Text>
            <Text style={styles.subtitle}>
              Customers see these details when you accept a request
            </Text>

            {/* Profile photo */}
            <TouchableOpacity
              style={styles.photoWrap}
              activeOpacity={0.85}
              onPress={() => openGallery('profile')}>
              {profileImage ? (
                <Image source={{uri: profileImage}} style={styles.photo} />
              ) : (
                <View style={styles.photoEmpty}>
                  <Text style={styles.photoPlus}>+</Text>
                </View>
              )}
              <Text style={styles.photoText}>
                {profileImage ? 'Change photo' : 'Add photo'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.label}>Phone number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter phone number"
              placeholderTextColor="#8A968D"
              keyboardType="phone-pad"
              style={styles.input}
            />

            <Text style={[styles.label, styles.labelGap]}>Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your address"
              placeholderTextColor="#8A968D"
              style={styles.input}
            />

            <Text style={[styles.label, styles.labelGap]}>Service</Text>
            <TouchableOpacity
              style={styles.input}
              activeOpacity={0.85}
              onPress={() => setDropdownOpen(true)}>
              <View style={styles.dropdownRow}>
                <Text
                  style={serviceName ? styles.dropdownValue : styles.dropdownHint}>
                  {serviceName || 'Select service'}
                </Text>
                <Text style={styles.dropdownArrow}>▾</Text>
              </View>
            </TouchableOpacity>

            <Text style={[styles.label, styles.labelGap]}>ID card</Text>
            {idUri ? (
              <TouchableOpacity
                style={styles.idCard}
                activeOpacity={0.85}
                onPress={() => openGallery('id')}>
                <Image
                  source={{uri: idUri}}
                  style={styles.idImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.idEmpty}
                activeOpacity={0.85}
                onPress={() => openGallery('id')}>
                <Text style={styles.idPlus}>+</Text>
                <Text style={styles.idText}>Add your ID card</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        
        {showDetails ? (
<>
            <TouchableOpacity
              style={styles.primaryButton}
              activeOpacity={0.85}
              onPress={() => {
                fillFields(userData);
                setIsEditing(true);
              }}>
              <Text style={styles.primaryText}>Edit profile</Text>
            </TouchableOpacity>
                                      <TouchableOpacity
                        style={styles.logoutButton}
                        activeOpacity={0.85}
                        onPress={handleLogout}>
                        <Text style={styles.logoutText}>Log out</Text>
                      </TouchableOpacity>
  
</>
        ) : (
          <View style={styles.barRow}>
            {!!userData && (
              <TouchableOpacity
                style={styles.secondaryButton}
                activeOpacity={0.85}
                disabled={saving}
                onPress={handleCancelEdit}>
                <Text style={styles.secondaryText}>Cancel</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.primaryButton,
                styles.flexGrow,
                saving && styles.buttonOff,
              ]}
              activeOpacity={0.85}
              disabled={saving}
              onPress={userData ? handleUpdate : handleAdd}>
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryText}>
                  {userData ? 'Update details' : 'Add details'}
                </Text>
              )}
            </TouchableOpacity>
            
          </View>
        )}
      </View>

      {/* Service picker */}
      <Modal
        transparent
        visible={dropdownOpen}
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDropdownOpen(false)}>
          <View style={styles.dropdownList}>
            <FlatList
              data={SERVICE_OPTIONS}
              keyExtractor={item => item}
              renderItem={({item}) => {
                const on = serviceName === item;
                return (
                  <TouchableOpacity
                    style={[styles.dropdownItem, on && styles.dropdownItemOn]}
                    onPress={() => {
                      setServiceName(item);
                      setDropdownOpen(false);
                    }}>
                    <Text
                      style={[
                        styles.dropdownItemText,
                        on && styles.dropdownItemTextOn,
                      ]}>
                      {item}
                    </Text>
                    {on && <Text style={styles.dropdownCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              }}
            />
            
          </View>
        </TouchableOpacity>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F8F4'},
  center: {justifyContent: 'center', alignItems: 'center'},
  content: {
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.03,
    paddingBottom: height * 0.15,
  },
  flexGrow: {flex: 1},

  /* Details view */
  heroCard: {
    backgroundColor: BRAND,
    borderRadius: width * 0.06,
    alignItems: 'center',
    paddingVertical: height * 0.035,
    marginBottom: height * 0.02,
    overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute',
    right: -width * 0.1,
    top: -width * 0.1,
    width: width * 0.4,
    height: width * 0.4,
    borderRadius: width * 0.2,
    backgroundColor: '#1C7A33',
  },
  avatar: {
    width: width * 0.26,
    height: width * 0.26,
    borderRadius: width * 0.13,
    backgroundColor: '#F6B93B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: width * 0.26,
    height: width * 0.26,
    borderRadius: width * 0.13,
    borderWidth: 3,
    borderColor: '#fff',
  },
  avatarInitial: {fontSize: width * 0.1, fontWeight: '800', color: INK},
  heroName: {
    fontSize: width * 0.058,
    fontWeight: '800',
    color: '#fff',
    marginTop: height * 0.016,
  },
  heroChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: width * 0.04,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.007,
    marginTop: height * 0.01,
  },
  heroChipText: {fontSize: width * 0.036, fontWeight: '700', color: '#fff'},

  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.045,
    paddingHorizontal: width * 0.04,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.02,
  },
  infoLabel: {fontSize: width * 0.036, color: MUTED},
  infoValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: width * 0.04,
    fontWeight: '700',
    color: INK,
    marginLeft: width * 0.04,
  },
  divider: {height: 1, backgroundColor: '#EEF1EE'},

  /* Form view */
  eyebrow: {
    fontSize: width * 0.03,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: BRAND,
  },
  title: {fontSize: width * 0.062, fontWeight: '800', color: INK, marginTop: 4},
  subtitle: {
    fontSize: width * 0.036,
    color: MUTED,
    marginTop: height * 0.005,
    marginBottom: height * 0.025,
  },

  photoWrap: {alignItems: 'center', marginBottom: height * 0.025},
  photo: {
    width: width * 0.26,
    height: width * 0.26,
    borderRadius: width * 0.13,
  },
  photoEmpty: {
    width: width * 0.26,
    height: width * 0.26,
    borderRadius: width * 0.13,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: BRAND,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlus: {fontSize: width * 0.1, color: BRAND, fontWeight: '300'},
  photoText: {
    fontSize: width * 0.036,
    fontWeight: '700',
    color: BRAND,
    marginTop: height * 0.01,
  },

  label: {
    fontSize: width * 0.033,
    fontWeight: '700',
    color: INK,
    marginBottom: height * 0.01,
  },
  labelGap: {marginTop: height * 0.02},
  input: {
    height: height * 0.065,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.035,
    paddingHorizontal: width * 0.035,
    fontSize: width * 0.038,
    color: INK,
    justifyContent: 'center',
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownValue: {fontSize: width * 0.038, color: INK},
  dropdownHint: {fontSize: width * 0.038, color: '#8A968D'},
  dropdownArrow: {fontSize: width * 0.04, color: MUTED},

  idCard: {
    height: height * 0.22,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.04,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idImage: {width: '100%', height: '100%'},
  idEmpty: {
    height: height * 0.16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: BRAND,
    borderRadius: width * 0.04,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idPlus: {fontSize: width * 0.09, color: BRAND, fontWeight: '300'},
  idText: {fontSize: width * 0.038, fontWeight: '700', color: BRAND},

  /* Bottom bar */
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.015,
    paddingBottom: height * 0.03,
  },
  barRow: {flexDirection: 'row', gap: width * 0.03},
  primaryButton: {
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOff: {opacity: 0.6},
  primaryText: {color: '#fff', fontSize: width * 0.04, fontWeight: '700'},
  secondaryButton: {
    height: height * 0.065,
    paddingHorizontal: width * 0.08,
    borderRadius: height * 0.0325,
    borderWidth: 1.5,
    borderColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {color: BRAND, fontSize: width * 0.04, fontWeight: '700'},

  /* Service picker modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20,35,26,0.4)',
    justifyContent: 'center',
    paddingHorizontal: width * 0.06,
  },
  dropdownList: {
    backgroundColor: '#fff',
    borderRadius: width * 0.05,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1EE',
  },
  dropdownItemOn: {backgroundColor: TINT},
  dropdownItemText: {fontSize: width * 0.04, color: INK},
  dropdownItemTextOn: {color: BRAND, fontWeight: '800'},
  dropdownCheck: {color: BRAND, fontWeight: '800', fontSize: width * 0.042},
    logoutButton: {
    height: height * 0.058,
    borderRadius: height * 0.029,
    borderWidth: 1.5,
    borderColor: DANGER,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: height * 0.025,
  },
  logoutText: {color: DANGER, fontWeight: '700', fontSize: width * 0.038},

});
