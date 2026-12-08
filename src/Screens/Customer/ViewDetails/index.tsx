import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import { CommonButton } from '../../../Components/CommonButton/CommonButton';
const {width,height}=Dimensions.get('window')
const ViewDetailCustomer = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const booking = route.params?.booking ?? route.params;

  const provider = booking?.provider;
const handleComplete=()=>{
    navigation.navigate('ProviderHome')
  }

  return (
    <View style={styles.container}>
      <ScrollView >

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Booking Details</Text>

          <View style={{width: 30}} />
        </View>

        {/* Booking Status */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Booking Status</Text>

          <Text
            style={[
              styles.status,
              booking?.status === 'accepted'
                ? styles.accepted
                : booking?.status === 'completed'
                ? styles.completed
                : styles.pending,
            ]}>
            {booking?.status?.toUpperCase()}
          </Text>
        </View>

        {/* Service Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Service Details</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Category</Text>
            <Text style={styles.value}>{booking?.category}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Services</Text>

          {booking?.service?.map((item: string, index: number) => (
            <View key={index} style={styles.serviceItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.serviceText}>{item}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.label}>Date</Text>

            <Text style={styles.value}>
              {booking?.date
                ?.toDate()
                .toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
            </Text>
          </View>
        </View>

        {/* Provider Details */}
        {provider && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Provider Details</Text>

            <View style={styles.providerHeader}>
              <View style={styles.avatar}>
                {provider?.profileImage ? (
                  <Image
                    source={{uri: provider.profileImage}}
                    style={styles.profileImage}
                  />
                ) : (
                  <Text style={styles.avatarText}>
                    {provider?.name?.charAt(0)?.toUpperCase() || 'P'}
                  </Text>
                )}
              </View>

              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>
                  {provider?.name || 'Provider'}
                </Text>

                <Text style={styles.providerCategory}>
                  {booking?.category}
                </Text>
              </View>
            </View>

            {provider?.phone && (
              <View style={styles.row}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.value}>{provider.phone}</Text>
              </View>
            )}

            {provider?.email && (
              <>
                <View style={styles.divider} />

                <View style={styles.row}>
                  <Text style={styles.label}>Email</Text>
                  <Text style={styles.value}>{provider.email}</Text>
                </View>
              </>
            )}

            {provider?.latitude && provider?.longitude && (
              <>
                <View style={styles.divider} />

                <View style={styles.row}>
                  <Text style={styles.label}>Location</Text>
                  <Text style={styles.value}>
                    {provider.latitude}, {provider.longitude}
                  </Text>
                </View>
              </>
            )}
          </View>
        )}

        {/* Address */}
        {booking?.address && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Service Address</Text>

            {(Array.isArray(booking.address) ? booking.address : [booking.address]).map((adrs: any, i: number) => (
              <View key={i}>
                <Text style={styles.address}>{adrs.building}</Text>
                {adrs.landmark && <Text style={styles.address}>{adrs.landmark}</Text>}
                <Text style={styles.address}>{adrs.area}, {adrs.city}</Text>
                <Text style={styles.address}>PIN: {adrs.pincode}</Text>
                {adrs.phone && <Text style={styles.address}>Phone: {adrs.phone}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Provider ID
        {booking?.providerId && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Booking Information</Text>

            <View style={styles.row}>
              <Text style={styles.label}>Booking ID</Text>
              <Text style={styles.value}>{booking.id}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.label}>Provider ID</Text>
              <Text style={styles.value}>{booking.providerId}</Text>
            </View>
          </View>
        )} */}
{/* <View>
  <CommonButton title='Complete' onPress={handleComplete}/>
</View> */}
      </ScrollView>
    </View>
  );
};

export default ViewDetailCustomer;

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
    flex: 1,
    backgroundColor: '#F8FAF8',
    paddingHorizontal: 18, marginBottom:width*0.09

  },

  header: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  back: {
    fontSize: 38,
    color: '#0B5D1E',
    lineHeight: 40,
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#123D1C',
  },

  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E1E8E2',
  },

  statusLabel: {
    color: '#777',
    fontSize: 13,
    marginBottom: 8,
  },

  status: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    fontWeight: '700',
    fontSize: 13,
  },

  pending: {
    backgroundColor: '#FFF4D6',
    color: '#A56A00',
  },

  accepted: {
    backgroundColor: '#E2F3E6',
    color: '#0B5D1E',
  },

  completed: {
    backgroundColor: '#E8F0FF',
    color: '#315EA8',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E1E8E2',
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
    marginBottom: 16,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  label: {
    fontSize: 13,
    color: '#888',
    flex: 1,
  },

  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1.5,
    textAlign: 'right',
  },

  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 15,
  },

  serviceItem: {
    flexDirection: 'row',
    marginTop: 8,
  },

  bullet: {
    color: '#0B5D1E',
    fontSize: 18,
    marginRight: 8,
  },

  serviceText: {
    fontSize: 14,
    color: '#444',
  },

  providerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DDEBDD',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },

  avatarText: {
    fontSize: 25,
    fontWeight: '700',
    color: '#0B5D1E',
  },

  providerInfo: {
    marginLeft: 14,
  },

  providerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
  },

  providerCategory: {
    fontSize: 13,
    color: '#777',
    marginTop: 4,
  },

  address: {
    fontSize: 14,
    color: '#444',
    lineHeight: 22,
    marginBottom: 3,
  },
});