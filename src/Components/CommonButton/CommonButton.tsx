import { Dimensions, GestureResponderEvent, Text, TouchableOpacity, View } from "react-native"

interface ButtonProps{
    title:string,
   onPress?: (event: GestureResponderEvent) => void;
   btnWidth:any
}
export const CommonButton=({title,onPress,btnWidth}:ButtonProps)=>{
    const {width} = Dimensions.get('window')
    return(
        <View style={{padding:width*0.01,width:btnWidth,height:width*0.12, backgroundColor:'#0B5D1E',borderRadius:width*0.03, justifyContent:'center', alignItems:'center'}}>
<TouchableOpacity onPress={onPress}>
    <Text style={{color:'white', fontSize:width*0.04,}}>{title}</Text>
</TouchableOpacity>
        </View>
    )
}