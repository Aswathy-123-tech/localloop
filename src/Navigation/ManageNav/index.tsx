import { VectorValue } from "@react-native-firebase/app/dist/module/internal/web/firebaseFirestore"
import { getAuth, onAuthStateChanged } from "@react-native-firebase/auth";
import { useEffect, useState } from "react";
import { View } from "react-native"
import { NavigationContainer } from '@react-navigation/native';
import { BottomNavigation } from "../BottomNavigation";
import AuthNavigation from "../AuthNavigation";
import { CustomerNavigation } from "../CustomerNav/CustomerNavigation";

export const ManageNavigation=()=>{
    const [isLoggedIn,setIsLoggedIn] = useState(false)
useEffect(() => {
    const auth = getAuth();

  const unsubscribe = onAuthStateChanged(auth, user => {
    if (user) {
      console.log('Logged in:', user.uid);
      setIsLoggedIn(true)
    } else {
      console.log('Not logged in');
      setIsLoggedIn(false)
    }
  });

  return unsubscribe;
}, []);

    return(
        <NavigationContainer>
            {isLoggedIn ? <CustomerNavigation/> : <AuthNavigation/>}
        </NavigationContainer>
    )
}