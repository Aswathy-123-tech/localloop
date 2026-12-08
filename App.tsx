import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {View, Text, PermissionsAndroid} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AuthNavigation from './src/Navigation/AuthNavigation';
import { ManageNavigation } from './src/Navigation/ManageNav';
import Geolocation from '@react-native-community/geolocation';

const App = () => {
    const [userLocation,setUserLocation]=useState({latitude:0,longitude:0})
  
  useEffect(() => {
    const requestPermission=async()=>{
      
  try{
  const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION, {
            title: 'Location Permission',
            message: 'This app needs access to your location to show your current position.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          })
  
  if(granted ==='granted'){
  console.log('location permission given')
  }else{
    console.log('location permission denied')
  }}catch(err){
  console.log(err);
  
  }
  
  }
    
    
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        console.log('loc',latitude,longitude);
        
      },
      error => console.log('Geolocation error:', error),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 3600000 }
    );
    requestPermission();
  }, [])
  
  return (
<SafeAreaProvider>
<ManageNavigation/>  
</SafeAreaProvider>  );
};

export default App;