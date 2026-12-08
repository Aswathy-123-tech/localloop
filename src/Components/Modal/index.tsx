import {Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { CommonButton } from '../CommonButton/CommonButton';

const {width} = Dimensions.get('window')
export const CommonModal=({setChangeAddress,changeAddress,handleUpdate,modalVisible,setModalVisible,handleCancel})=>{
    return(
<View style={{flex:1}}>
            <Modal
      visible={modalVisible}
      transparent
      animationType="slide"
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
    
        <View style={styles.modalCard}>
    
    { changeAddress ? <View>
              <Text style={styles.modalTitle}>
                Change Address
              </Text>
        
              <TextInput
                value={changeAddress?.building ?? ''}
                placeholder="Building"
                onChangeText={(text) =>
                  setChangeAddress(prev =>
                    prev ? { ...prev, building: text } : null
                  )
                }
              />
        
              <TextInput
                value={changeAddress?.area ?? ''}
                placeholder="Area"
                onChangeText={(text) =>
                  setChangeAddress(prev =>
                    prev ? { ...prev, area: text } : null
                  )
                }
              />
        
              <TextInput
                value={changeAddress?.city ?? ''}
                placeholder="City"
                onChangeText={(text) =>
                  setChangeAddress(prev =>
                    prev ? { ...prev, city: text } : null
                  )
                }
              />
        
              <TextInput
                value={changeAddress?.pincode ?? ''}
                placeholder="Pincode"
                onChangeText={(text) =>
                  setChangeAddress(prev =>
                    prev ? { ...prev, pincode: text } : null
                  )
                }
              />
        
              <TextInput
                value={changeAddress?.phone ?? ''}
                placeholder="Phone"
                onChangeText={(text) =>
                  setChangeAddress(prev =>
                    prev ? { ...prev, phone: text } : null
                  )
                }
              />
        
              <CommonButton
                onPress={handleUpdate}
                title="Change"
              />
        
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>
                  Cancel
                </Text>
              </TouchableOpacity>
        
    </View>:<View style={{margin:width*0.01}}>
        <Text style={styles.modalTitle}>
                Cancel Service
              </Text>
              <Text style={{marginBottom:width*0.04}}>Are you sure you want to cancel this service?</Text>
              <CommonButton title='Cancel Service' onPress={handleCancel}/>
              
    </View>
    }   
    
     </View>
    
      </View>
    </Modal>
    
</View>
    )
}
const styles = StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      padding:width*0.04
    },
    modalCard: {
      backgroundColor: 'white',
      padding: 20,
      borderRadius:width*0.05,
      marginTop:width*0.9
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10,
    },
    closeButton: {
      alignSelf: 'center',
      marginTop: 10,
    },
    closeButtonText: {
      color: 'blue',
    },
  });