import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Login } from "../../Screens/Auth/Login";
import { Register } from "../../Screens/Auth/Register";
import { CustomerHome } from "../../Screens/Customer";
import { BottomNavigation } from "../BottomNavigation";
import { AddAddress } from "../../Screens/Customer/AddAddress";


const AuthNavigation=()=>{
    const Stack=createNativeStackNavigator()
    return(
        <Stack.Navigator screenOptions={{headerShown:false}}>
              <Stack.Screen name="Login" component={Login}/>
                <Stack.Screen name="Register" component={Register}/>
                                {/* <Stack.Screen name="AddAddress" component={AddAddress}/>

                <Stack.Screen name="BottomNav" component={BottomNavigation}/> */}

        </Stack.Navigator>
    )
}

export default AuthNavigation;
