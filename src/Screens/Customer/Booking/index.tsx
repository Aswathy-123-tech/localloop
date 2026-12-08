
import { getAuth } from '@react-native-firebase/auth';
import { collection, doc, getDocs, getFirestore } from '@react-native-firebase/firestore';
import { useNavigation, useRoute } from '@react-navigation/core';
import {useEffect, useState} from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DatePicker from 'react-native-date-picker';

const {width,height} = Dimensions.get('window');

export const Booking = () => {
  const navigation = useNavigation()
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date());
const route = useRoute()
const service = route?.params?.service
const category = route?.params?.category

  console.log('service is : ',service)
  type Address= {
    phone:string;
    building:String;
    landmark?:String;
    area:String;
    city:String;
    pincode:string;
    saveAs?:String;

}

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [address, setAddress] = useState<Address[]>([]);

  const services = [
    'Fan Repair',
    'AC Repair',
    'Wiring',
    'Switch Repair',
    'Light Installation',
    'Geyser Repair',
  ];
  const handleSelectService = (service: string) => {
    setSelectedServices(prev => {
      if (prev.includes(service)) {
        return prev.filter(item => item !== service);
      }

      return [...prev, service];
    });
  };

  const handleContinue = () => {
    console.log('Selected services:', selectedServices);
    console.log('Selected date:', date);

    // Later:
    // navigate to address selection / booking confirmation
  };
const callAddress=async()=>{
    const user:any = getAuth().currentUser ;
    try{
        const db = getFirestore();
        const userRef = doc(db, 'Users',user.uid ); 
        const addressSnapshot = await getDocs(collection(userRef, 'addresses'));
        const addressData:Address[] = addressSnapshot.docs.map(doc => doc.data() as Address );
        console.log(addressData, 'address');
        setAddress(addressData)
    }catch(error){
        console.log(error)
    }
}
useEffect(()=>{
callAddress()
},[])

  return (
    <View style={styles.container}>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {/* Header */}
{ service ? 
          <View style={styles.header}>
            <Text style={styles.title}>Selected Service</Text>
  
            <Text style={styles.subtitle}>
              {service} {category}
            </Text>
          </View>
:

<View>
          <View style={styles.header}>
            <Text style={styles.title}>Book a Service</Text>
  
            <Text style={styles.subtitle}>
              Select the service you need
            </Text>
          </View>
  
          {/* Services */}
          <View style={styles.section}>
  
            <Text style={styles.sectionTitle}>
              Select Services
            </Text>
  
            <Text style={styles.smallText}>
              You can select one or more services
            </Text>
  
            <View style={styles.servicesContainer}>
  
              {services.map(service => (
                <TouchableOpacity
                  key={service}
                  activeOpacity={0.8}
                  onPress={() => handleSelectService(service)}
                  style={[
                    styles.serviceCard,
                    selectedServices.includes(service) &&
                      styles.selectedService,
                  ]}
                >
  
                  <View
                    style={[
                      styles.checkbox,
                      selectedServices.includes(service) &&
                        styles.checkboxSelected,
                    ]}
                  >
                    {selectedServices.includes(service) && (
                      <Text style={styles.check}>✓</Text>
                    )}
                  </View>
  
                  <Text
                    style={[
                      styles.serviceText,
                      selectedServices.includes(service) &&
                        styles.selectedText,
                    ]}
                  >
                    {service}
                  </Text>
  
                </TouchableOpacity>
              ))}
  
            </View>
          </View>
  
</View>
}        {/* Date */}
        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Schedule Date
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setOpen(true)}
            style={styles.dateButton}
          >

            <View>
              <Text style={styles.dateLabel}>
                Selected Date
              </Text>

              <Text style={styles.dateText}>
                {date.toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
            </View>

            <Text style={styles.calendarIcon}>
              📅
            </Text>

          </TouchableOpacity>

        </View>

        {/* Address */}
{  address ?     
      <View>
{ address.map((item)=>
  <View style={styles.addressColoumn}>
    <Text>Phone:{item.phone}</Text>
    <Text>{item.building}</Text>
    <Text>{item.area}{ item.landmark ?  <Text>,{item.landmark}</Text>:<Text></Text>
}  
</Text>
  <Text>{item.city}</Text>
    <Text>{item.pincode}</Text>
    
  </View>
)             
}              </View>  : 
      <TouchableOpacity
                activeOpacity={0.8}
                style={styles.addressCard} >

                <View style={styles.addressIcon}>
                  <Text>📍</Text>
                </View>

                <View style={{flex: 1}}>
                  <Text style={styles.addressTitle}>
                    Select Saved Address
                  </Text>

                  <Text style={styles.addressSubtitle}>
                    Choose where you need the service
                  </Text>
                </View>

                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>

}     

        {/* Selected services summary */}
        {selectedServices.length > 0 && (
          <View style={styles.summaryCard}>

            <Text style={styles.summaryTitle}>
              Selected Services
            </Text>

            {selectedServices.map(service => (
              <Text
                key={service}
                style={styles.summaryItem}
              >
                ✓ {service}
              </Text>
            ))}

          </View>
        )}

        {/* Continue */}
        <TouchableOpacity 
          activeOpacity={0.8}
          disabled={(selectedServices.length === 0 && !service)}
          onPress={()=>navigation.navigate('BookingSummary',{category:category,service:service,date:date,address:address})}
          style={[
            styles.continueButton,
            (selectedServices.length === 0 && !service ) &&
              styles.disabledButton,
          ]}
        >

          <Text style={styles.continueText}>
            Continue
          </Text>

          <Text style={styles.continueArrow}>
            →
          </Text>

        </TouchableOpacity>

      </ScrollView>

      {/* Date Picker */}
      <DatePicker
        modal
        open={open}
        date={date}
        mode="date"
        minimumDate={new Date()}
        onConfirm={selectedDate => {
          setDate(selectedDate);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />

    </View>
  );
};

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },

  content: {
    padding: width * 0.05,
    paddingBottom: 40,
  },

  header: {
    marginTop: width * 0.05,
    marginBottom: width * 0.07,
  },

  title: {
    fontSize: width * 0.065,
    fontWeight: '700',
    color: '#123D1C',
  },

  subtitle: {
    fontSize: width * 0.035,
    color: '#777',
    marginTop: 6,
  },

  section: {
    marginBottom: width * 0.06,
  },

  sectionTitle: {
    fontSize: width * 0.043,
    fontWeight: '700',
    color: '#222',
    marginBottom: 5,
  },

  smallText: {
    fontSize: width * 0.032,
    color: '#888',
    marginBottom: 15,
  },

  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  serviceCard: {
    width: width * 0.42,
    minHeight: 55,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#DDE5DE',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  selectedService: {
    borderColor: '#0B5D1E',
    backgroundColor: '#E8F3EA',
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#AAA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  checkboxSelected: {
    backgroundColor: '#0B5D1E',
    borderColor: '#0B5D1E',
  },

  check: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  serviceText: {
    flex: 1,
    fontSize: width * 0.033,
    color: '#333',
  },

  selectedText: {
    color: '#0B5D1E',
    fontWeight: '700',
  },

  dateButton: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE5DE',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
addressColoumn:{
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE5DE',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
marginBottom:width*0.09
},
  dateLabel: {
    fontSize: width * 0.03,
    color: '#888',
    marginBottom: 4,
  },

  dateText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#123D1C',
  },

  calendarIcon: {
    fontSize: 25,
  },

  addressCard: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDE5DE',
    elevation: 2,
  },

  addressIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E8F3EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  addressInfo: {
    flex: 1,
  },

  addressTitle: {
    fontSize: width * 0.037,
    fontWeight: '600',
    color: '#222',
  },

  addressSubtitle: {
    fontSize: width * 0.03,
    color: '#888',
    marginTop: 3,
  },

  arrow: {
    fontSize: 28,
    color: '#0B5D1E',
  },

  summaryCard: {
    backgroundColor: '#E8F3EA',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  summaryTitle: {
    fontSize: width * 0.038,
    fontWeight: '700',
    color: '#123D1C',
    marginBottom: 8,
  },

  summaryItem: {
    fontSize: width * 0.034,
    color: '#355A3C',
    marginTop: 5,
  },

  continueButton: {
    height: height * 0.065,
    backgroundColor: '#0B5D1E',
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },

  disabledButton: {
    backgroundColor: '#AAB5AC',
  },

  continueText: {
    color: '#FFFFFF',
    fontSize: width * 0.04,
    fontWeight: '700',
  },

  continueArrow: {
    color: '#FFFFFF',
    fontSize: width * 0.05,
    marginLeft: 10,
  },
});

