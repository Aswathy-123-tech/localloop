import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/core';
import {
  createUserWithEmailAndPassword,
  getAuth,
} from '@react-native-firebase/auth';
import {doc, getFirestore, setDoc} from '@react-native-firebase/firestore';
import Geolocation from '@react-native-community/geolocation';

const {width, height} = Dimensions.get('window');

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const TINT = '#E3F1E5';
const ERROR = '#B3261E';

const ROLES = [
  {value: 'Customer', title: 'Customer', sub: 'I need a service'},
  {value: 'Provider', title: 'Provider', sub: 'I offer services'},
];

export const Register = () => {
  const navigation = useNavigation<any>();
  const [role, setRole] = useState('Customer');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [paswdError, setPaswdError] = useState('');
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    Geolocation.getCurrentPosition(
      pos =>
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
      err => console.log('location error', err),
      {enableHighAccuracy: true, timeout: 10000},
    );
  }, []);

  const auth = getAuth();

  const handleRegister = async () => {
    if (loading) {
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setError('');
    setEmailError('');
    setPaswdError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill all the fields');
      return;
    }
    if (!userLocation) {
      setError('Unable to get location. Please allow location permission.');
      return;
    }
    if (!emailRegex.test(email.trim())) {
      setEmailError('Please enter a valid email');
      return;
    }
    if (password.length < 6) {
      setPaswdError('Password should be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      const db = getFirestore();
      await setDoc(doc(db, 'Users', result.user.uid), {
        name: name.trim(),
        email: email.trim(),
        role,
        location: userLocation,
      });

      console.log('User created:', result.user.uid);
      setEmail('');
      setPassword('');
      setName('');
    } catch (err: any) {
      console.log('error', err.code);
      console.log('errormsg', err.message);
      Alert.alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar backgroundColor={BRAND} barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Brand header */}
        <View style={styles.top}>
          <View style={styles.circle} />
          <View style={styles.logo}>
            <Text style={styles.logoText}>L</Text>
          </View>
          <Text style={styles.brand}>LocalLoop</Text>
          <Text style={styles.tagline}>Join LocalLoop in a minute</Text>
        </View>

        {/* Form sheet */}
        <View style={styles.sheet}>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Tell us a little about you</Text>

          <Text style={styles.label}>Full name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor="#8A968D"
            style={styles.input}
          />

          <Text style={[styles.label, styles.labelGap]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#8A968D"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, !!emailError && styles.inputError]}
          />
          {!!emailError && <Text style={styles.error}>{emailError}</Text>}

          <Text style={[styles.label, styles.labelGap]}>Password</Text>
          <View style={[styles.inputRow, !!paswdError && styles.inputError]}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              placeholderTextColor="#8A968D"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={styles.inputFlex}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(s => !s)}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Text style={styles.showText}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>
          {!!paswdError && <Text style={styles.error}>{paswdError}</Text>}

          {/* Role */}
          <Text style={[styles.label, styles.labelGap]}>I am a</Text>
          <View style={styles.roleRow}>
            {ROLES.map(r => {
              const on = role === r.value;
              return (
                <TouchableOpacity
                  key={r.value}
                  activeOpacity={0.85}
                  style={[styles.roleCard, on && styles.roleCardOn]}
                  onPress={() => setRole(r.value)}
                  accessibilityRole="radio"
                  accessibilityState={{selected: on}}>
                  <View style={[styles.radio, on && styles.radioOn]}>
                    {on && <View style={styles.radioDot} />}
                  </View>
                  <Text style={[styles.roleTitle, on && styles.roleTitleOn]}>
                    {r.title}
                  </Text>
                  <Text style={styles.roleSub}>{r.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, loading && styles.buttonOff]}
            disabled={loading}
            onPress={handleRegister}>
            <Text style={styles.buttonText}>
              {loading ? 'Creating account...' : 'Create account'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Text style={styles.footerLink}> Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: BRAND},
  scroll: {flexGrow: 1},

  /* Header */
  top: {
    height: height * 0.24,
    paddingHorizontal: width * 0.07,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circle: {
    position: 'absolute',
    right: -width * 0.12,
    top: -width * 0.12,
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: '#1C7A33',
  },
  logo: {
    width: width * 0.14,
    height: width * 0.14,
    borderRadius: width * 0.045,
    backgroundColor: '#F6B93B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {fontSize: width * 0.065, fontWeight: '800', color: INK},
  brand: {
    fontSize: width * 0.07,
    fontWeight: '800',
    color: '#fff',
    marginTop: height * 0.015,
  },
  tagline: {
    fontSize: width * 0.035,
    color: '#BFE3C6',
    marginTop: height * 0.005,
  },

  /* Sheet */
  sheet: {
    flex: 1,
    minHeight: height * 0.76,
    backgroundColor: '#F5F8F4',
    borderTopLeftRadius: width * 0.08,
    borderTopRightRadius: width * 0.08,
    paddingHorizontal: width * 0.06,
    paddingTop: height * 0.035,
    paddingBottom: height * 0.04,
  },
  title: {fontSize: width * 0.06, fontWeight: '800', color: INK},
  subtitle: {
    fontSize: width * 0.035,
    color: MUTED,
    marginTop: height * 0.005,
    marginBottom: height * 0.025,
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
  },
  inputRow: {
    height: height * 0.065,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.035,
    paddingHorizontal: width * 0.035,
  },
  inputFlex: {flex: 1, fontSize: width * 0.038, color: INK, padding: 0},
  inputError: {borderColor: ERROR},
  showText: {fontSize: width * 0.035, fontWeight: '700', color: BRAND},
  error: {fontSize: width * 0.032, color: ERROR, marginTop: height * 0.008},
  errorBox: {
    backgroundColor: '#FCE8E6',
    borderRadius: width * 0.03,
    padding: width * 0.03,
    marginTop: height * 0.02,
  },
  errorBoxText: {fontSize: width * 0.035, color: ERROR, fontWeight: '600'},

  /* Role */
  roleRow: {flexDirection: 'row', gap: width * 0.03},
  roleCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: width * 0.04,
    padding: width * 0.035,
  },
  roleCardOn: {backgroundColor: TINT, borderColor: BRAND},
  radio: {
    width: width * 0.055,
    height: width * 0.055,
    borderRadius: width * 0.0275,
    borderWidth: 1.5,
    borderColor: '#B9CBBB',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginBottom: height * 0.008,
  },
  radioOn: {borderColor: BRAND},
  radioDot: {
    width: width * 0.03,
    height: width * 0.03,
    borderRadius: width * 0.015,
    backgroundColor: BRAND,
  },
  roleTitle: {fontSize: width * 0.04, fontWeight: '800', color: INK},
  roleTitleOn: {color: BRAND},
  roleSub: {fontSize: width * 0.032, color: MUTED, marginTop: height * 0.004},

  button: {
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: height * 0.03,
  },
  buttonOff: {opacity: 0.6},
  buttonText: {color: '#fff', fontSize: width * 0.04, fontWeight: '700'},

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: height * 0.025,
  },
  footerText: {fontSize: width * 0.035, color: MUTED},
  footerLink: {fontSize: width * 0.035, fontWeight: '800', color: BRAND},
});
