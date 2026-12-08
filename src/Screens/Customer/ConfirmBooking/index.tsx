
import { getAuth } from '@react-native-firebase/auth';
import { collection, deleteDoc, doc, getDoc, getDocs, getFirestore, query, updateDoc, where } from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import React, {useEffect, useState} from 'react';
import {
  Dimensions,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,Image
} from 'react-native';
import { CommonModal } from '../../../Components/Modal';

const {width} = Dimensions.get('window');

export const ConfirmBooking = () => {
  const [activeTab, setActiveTab] = useState('Upcoming');
const [bookings,setBookings] = useState([])
const [modalVisible,setModalVisible] = useState(false)
const [bookingId,setBookingId] = useState(null)
const navigation = useNavigation()
const [providerId,setProviderId] = useState('')

const callBooking = async () => {
  const user = getAuth().currentUser;

  if (!user) {
    console.log('No logged in user');
    return;
  }

  try {
    const db = getFirestore();

    const q = query(
      collection(db, 'Bookings'),
      where('uid', '==', user.uid),
    );

    const docSnap = await getDocs(q);

    const bookings = docSnap.docs.map(item => ({
      id: item.id,
      ...item.data(),
    }));

    const bookingsWithProvider = await Promise.all(
      bookings.map(async booking => {
        if (!booking.providerId) {
          return booking;
        }

        const providerRef = doc(
          db,
          'Users',
          booking.providerId,
          'providerdetails',
          'details',
        );

        const providerSnap = await getDoc(providerRef);

        if (providerSnap.exists()) {
          const providerData = providerSnap.data();

          console.log(
            'Provider profile image:',
            providerData?.profileImage,
          );

          return {
            ...booking,
            provider: providerData,
          };
        }

        return booking;
      }),
    );

    setBookings(bookingsWithProvider);

    console.log('Bookings with provider:', bookingsWithProvider);
  } catch (err) {
    console.log('Error loading bookings:', err);
  }
};
console.log(bookings,'booking');

useFocusEffect(
  React.useCallback(() => {
    callBooking();
  }, [])
);

useEffect(() => {
  const unsubscribe = navigation.addListener('beforeRemove', (e) => {
    e.preventDefault();
    navigation.navigate('Main', { screen: 'Home' });
  });
  return unsubscribe;
}, [navigation]);

const handleCancel=async()=>{
  const db = getFirestore()
  
try{
  await updateDoc(doc(db, 'Bookings', bookingId), {
    status:'cancelled'
  })
  setModalVisible(false)
  callBooking()
}catch(err){
console.log(err);

}
}
const handleClearAll = async () => {
  const user = getAuth().currentUser;
  if (!user) return;
  try {
    const db = getFirestore();
    const status = activeTab === 'Completed' ? 'Completed' : 'cancelled';
    const q = query(collection(db, 'Bookings'), where('uid', '==', user.uid), where('status', '==', status));
    const snap = await getDocs(q);
    await Promise.all(snap.docs.map(d => deleteDoc(doc(db, 'Bookings', d.id))));
    callBooking();
  } catch (err) {
    console.log(err);
  }
};

const hanldeCall = (phone: string) => {
  if (phone) Linking.openURL(`tel:${phone}`);
};
//   useEffect(()=>{
//     callBooking()
//     navigation.reset({
//   index: 0,
//   routes: [
//     {
//       name: 'Main',
//       params: {
//         screen: 'Home',
//       },
//     },
//   ],
// });
//   },[])
  // Dummy booking data


  const filteredBooking = bookings
    .filter(booking => {
      if (activeTab === 'Upcoming') return booking.status === 'Pending' || booking.status === 'accepted' || booking.status === 'In Progress';
      if (activeTab === 'Completed') return booking.status === 'Completed';
      if (activeTab === 'Cancelled') return booking.status === 'cancelled';
      return false;
    })
    .sort((a, b) => (a.status === 'Pending' ? -1 : b.status === 'Pending' ? 1 : 0))

  return (
    <View style={styles.container}>

      {/* Header */}

      <View style={styles.titleRow}>
        <Text style={styles.title}>My Bookings</Text>
        {(activeTab === 'Completed' || activeTab === 'Cancelled') && filteredBooking.length > 0 && (
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={styles.clearAll}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}

      <View style={styles.tabs}>

        {['Upcoming', 'Completed', 'Cancelled'].map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[
              styles.tab,
              activeTab === tab && styles.activeTab,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}

      </View>

      {/* Booking List */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >

        {filteredBooking.length === 0 ? (

          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>
              📋
            </Text>

            <Text style={styles.emptyTitle}>
              No {activeTab.toLowerCase()} bookings
            </Text>

            <Text style={styles.emptyText}>
              Your bookings will appear here.
            </Text>
          </View>

        ) : (

          filteredBooking.map(booking => (

            <View
              key={booking.id}
              style={styles.card}
            >

              {/* Category */}

              <View style={styles.categoryRow}>

                {/* <View style={styles.iconBox}>
                  <Text style={styles.icon}>
                    {booking.category}
                  </Text>
                </View> */}

                <View style={styles.categoryInfo}>

                  <Text style={styles.category}>
                    {booking.category}
                  </Text>

{     booking.service?.map((item)=>
  <Text style={styles.services}>
                    {item}
                  </Text>
)      
}
                </View>

                {/* Status */}

<View
  style={[
    styles.status,
    booking.status === 'Pending'
      ? styles.pending
      : (booking.status === 'accepted' ||booking.status === 'In Progress')
      ? styles.accepted
      : booking.status === 'Completed'
      ? styles.completed
      : styles.cancelled,
  ]}
>
<Text style={styles.statusText}>
  {booking.status === 'Pending'
    ? 'Pending'
    : booking.status === 'accepted'
    ? 'Accepted': booking.status === 'In Progress'?'In Progress'
    : booking.status === 'Completed'
    ? 'Completed'
    : 'Cancelled'}
</Text>
                </View>

              </View>


              {/* Date */}

<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                <View style={styles.dateRow}>
  
                  <View style={styles.dateItem}>
                    <Text style={styles.dateIcon}>
                      📅
                    </Text>
  
                    <View>
                      <Text style={styles.label}>
                        Date
                      </Text>
  
                      <Text style={styles.value}>
                        {booking.date?.toDate().toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
  
                      </Text>
                    </View>
                  </View>
  
  
                  {/* <View style={styles.dateItem}>
                    <Text style={styles.dateIcon}>
                      🕐
                    </Text>
  
                    <View>
                      <Text style={styles.label}>
                        Time
                      </Text>
  
                      <Text style={styles.value}>
                        {booking.time}
                      </Text>
                    </View>
                  </View> */}
  
                </View>
{  !( booking.status === 'In Progress' ||  booking.status === 'Completed'||  booking.status === 'cancelled' ) &&  
<TouchableOpacity style={styles.cancel} onPress={()=>{setModalVisible(true)
                  setBookingId(booking.id)
                }}>
                  <Text style={{color:'red',marginVertical:10}}>Cancel</Text>
                </TouchableOpacity>
}  
</View>

              {/* Provider Section */}

              {booking.status === 'Pending' ? (
                <View style={styles.providerSection}>
                  <View style={styles.providerAvatar}>
                    <Text style={styles.avatarText}>⏳</Text>
                  </View>
                  <View style={styles.providerInfo}>
                    <Text style={styles.providerName}>Looking for provider...</Text>
                    <Text style={styles.providerService}>You’ll be notified once assigned</Text>
                  </View>
                </View>
              ) : booking.providerId ? (
                <View>
                  <View style={styles.providerSection}>
                    <View style={styles.providerAvatar}>
                      {booking.provider?.profileImage ? (
                        <Image source={{ uri: booking.provider.profileImage }} style={styles.avatarImage} />
                      ) : (
                        <Text style={styles.avatarText}>{booking.provider?.name?.charAt(0)?.toUpperCase() ?? 'P'}</Text>
                      )}
                    </View>
                    <View style={styles.providerInfo}>
                      <Text style={styles.providerName}>{booking.provider?.name ?? 'Provider'}</Text>
                      <Text style={styles.providerService}>{booking.category}</Text>
                    </View>
                  </View>

                  {/* Buttons */}
                  <View style={styles.buttons}>
{  !( booking.status === 'Completed' || booking.status  ==='cancelled' )&&    
<TouchableOpacity style={styles.callButton} onPress={() => hanldeCall(booking.provider?.phone)}>
                      <Text style={styles.callText}>📞 Call</Text>
                    </TouchableOpacity>
}                    <TouchableOpacity
                      style={styles.detailsButton}
                      onPress={() => navigation.navigate('ViewDetailCustomer', booking)}
                    >
                      <Text style={styles.detailsText}>View Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}

            </View>

          ))

        )}

      </ScrollView>
<CommonModal modalVisible={modalVisible} setModalVisible={setModalVisible} handleCancel={handleCancel}/>
    </View>
  );
};


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
    paddingHorizontal: width * 0.05,
  },

  title: {
    fontSize: width * 0.065,
    fontWeight: '700',
    color: '#123D1C',
    marginTop: width * 0.1,
    marginBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: width * 0.1,
    marginBottom: 20,
  },
  clearAll: {
    fontSize: width * 0.035,
    fontWeight: '700',
    color: '#B3261E',
  },

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#E9EEE9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },

  tab: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: 11,
  },

  activeTab: {
    backgroundColor: '#0B5D1E',
  },

  tabText: {
    fontSize: width * 0.029,
    color: '#666',
    fontWeight: '600',
  },

  activeTabText: {
    color: '#FFFFFF',
  },

  list: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 17,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E8E2',
    elevation: 2,
  },

  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: '#E8F3EA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    fontSize: 24,
  },

  categoryInfo: {
    flex: 1,
    marginLeft: 12,
  },

  category: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: '#222',
  },

  services: {
    fontSize: width * 0.029,
    color: '#777',
    marginTop: 4,
  },

  status: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },

  accepted: {
    backgroundColor: '#E2F3E6',
  },

  completed: {
    backgroundColor: '#E8F0FF',
  },

  cancelled: {
    backgroundColor: '#FFE8E8',
  },

  statusText: {
    fontSize: width * 0.025,
    fontWeight: '600',
  },

  dateRow: {
    // flexDirection: 'row',
    marginTop: 18,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },

  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  dateIcon: {
    fontSize: 20,
    marginRight: 9,
  },

  label: {
    fontSize: width * 0.026,
    color: '#888',
  },

  value: {
    fontSize: width * 0.031,
    color: '#333',
    fontWeight: '600',
    marginTop: 2,
  },
cancel:{
    marginTop:'auto'
} ,
  providerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },

  providerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#DDEBDD',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0B5D1E',
  },

  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },

  providerInfo: {
    marginLeft: 12,
  },

  providerName: {
    fontSize: width * 0.036,
    fontWeight: '700',
    color: '#222',
  },

  providerService: {
    fontSize: width * 0.029,
    color: '#777',
    marginTop: 2,
  },

  rating: {
    fontSize: width * 0.029,
    color: '#555',
    marginTop: 3,
  },

  details: {
    flexDirection: 'row',
    backgroundColor: '#F6F8F6',
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
    gap: 35,
  },

  detailLabel: {
    fontSize: width * 0.025,
    color: '#888',
  },

  detailValue: {
    fontSize: width * 0.03,
    fontWeight: '600',
    color: '#333',
    marginTop: 3,
  },

  completedProvider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },

  price: {
    marginLeft: 'auto',
    fontSize: width * 0.04,
    fontWeight: '700',
    color: '#0B5D1E',
  },

  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },

  callButton: {
    flex: 1,
    height: 45,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0B5D1E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  callText: {
    color: '#0B5D1E',
    fontWeight: '600',
  },

  detailsButton: {
    flex: 1,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#0B5D1E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  detailsText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  fullButton: {
    height: 45,
    borderRadius: 12,
    backgroundColor: '#0B5D1E',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },

  fullButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  empty: {
    alignItems: 'center',
    marginTop: 100,
  },

  emptyIcon: {
    fontSize: 50,
  },

  emptyTitle: {
    fontSize: width * 0.042,
    fontWeight: '700',
    color: '#333',
    marginTop: 15,
  },

  emptyText: {
    color: '#888',
    marginTop: 5,
  },
pending: {
  backgroundColor: '#FFF4D6',
},

});

