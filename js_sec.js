base_URL = 'http://localhost:8000'
let mode = 'CREATE' //defualt setting
let selectedID = '' //window.location.search ใช้เอาparam จาก httpได้ ลองใช้ใน console webกูละจะรู้

window.onload = async () => {
    // นำ parameter ทั้งหมดมาใส่ตัวแปร urlParams
    const urlParams = new URLSearchParams(window.location.search)
    // ดึง id ออกมาจาก parameter
    const id = urlParams.get('id')
    console.log('กูดึงidมา', id)

    if (id) { //ถ้ามันมี id มาซึ่งเกิดจากการกดedit
        mode = 'EDIT'
        selectedID = id
    }
    //เราจะดึงข้อมูลuserเก่า 
    try {
        const response = await axios.get(`${base_URL}/users/${id}`)
        const userdata = response.data // อย่าลืมใส่ .data เพราะการใช้ axios มันจะมีข้อมูลบก็ต่อเมื่อใส่ .data
        console.log('Data', response.data)

        //เอาใส่ box userจะได้แก้ไขได้ถูก
        let firstnameDOM = document.querySelector('input[name=firstname]')
        let lastnameDOM = document.querySelector('input[name=lastname]')
        let ageDOM = document.querySelector('input[name=age]')
        let descriptionDOM = document.querySelector('textarea[name=description]')

        //ใส่กลับเข้าไปใน block
        firstnameDOM.value = userdata.firstname
        lastnameDOM.value = userdata.lastname
        ageDOM.value = userdata.age
        descriptionDOM.value = userdata.description

        //ใส่กลับกรณี gender (radio type)
        let genderDOMs = document.querySelectorAll('input[name=Gender]')
        for(let i =0;i<genderDOMs.length;i++){
            if(genderDOMs[i].value == userdata.gender){
                genderDOMs[i].checked = true
            }
        }
        let interestDOMs = document.querySelectorAll('input[name=Interest]')
        for(let i =0;i<interestDOMs.length;i++){
            if(userdata.interest.includes(interestDOMs[i].value)){
                interestDOMs[i].checked = true
            }
        }

    } catch (error) {
        console.log('Error', "errorโว๊ยยย")
    }
}
const validateData = (userData) => {
    let errors = []
    //ถ้าfield นั้นไม่มีค่า null ให้ทำการใส่ข้อความไปในarray error 
    if (!userData.firstname) {
        errors.push('Please enter firstname')
    }
    if (!userData.lastname) {
        errors.push('Please enter lastname')
    }
    if (!userData.age) {
        errors.push('Please enter age')
    }
    if (!userData.gender) {
        errors.push('Please enter gender')
    }
    if (!userData.description) {
        errors.push('Please enter description')
    }
    if (!userData.interest) {
        errors.push('Please enter interest')
    }

    return errors
}

const submitData = async () => {
    let firstnameDOM = document.querySelector('input[name=firstname]') || {}
    let lastnameDOM = document.querySelector('input[name=lastname]') || {}
    let ageDOM = document.querySelector('input[name=age]') || {}

    let genderDOM = document.querySelector('input[name=Gender]:checked') || {}

    let interestDOM = document.querySelectorAll('input[name=Interest]:checked') || {}
    let descriptionDOM = document.querySelector('textarea[name=description]') || {}

    let messageDOM = document.getElementById('message') || {}

    try {
        let interest_array = ''
        for (let i = 0; i < interestDOM.length; i++) {
            if (i == interestDOM.length - 1) {
                interest_array += interestDOM[i].value
                break
            }
            interest_array += interestDOM[i].value + ','
        }
        //object
        let userData = {
            firstname: firstnameDOM.value,
            lastname: lastnameDOM.value,
            age: ageDOM.value,
            gender: genderDOM.value,
            description: descriptionDOM.value,
            interest: interest_array
        }


        // submit data
        console.log('Submitted Data', userData)
        const error = validateData(userData)
        if (error.length > 0) { //ถ้าarray ที่คืนมา มีelement ก็throw errorออกไป
            //มีerror
            throw {
                message: 'กรอกข้อมูลไม่ครบ',
                errors: error
            }
        }

        if (mode=="CREATE"){
            const response = await axios.post(`${base_URL}/users`, userData)
            console.log('response data', response.data)
            message_nice = "Successful Save data"        // ← ใส่ให้กรณี CREATE
        }else if(mode=="EDIT"){
            const response = await axios.put(`${base_URL}/users/${selectedID}` ,userData)
            message_nice = "Successful editted data"
            console.log('response data', response.data)
        }

        messageDOM.innerText = message_nice
        messageDOM.className = 'message success'
    } catch (error) {
        console.log('error message', error.errorMessage)
        console.log('error', error.errors)
        if (error.response) {
            console.log(error.response)
            error.message = error.response.data.message //ถ้าเอา error จากหน้าบ้าน ก็ error.message แล้วก็ไม่ต้องใส่ if แล้ว เพราะไม่ต้องรอ error response จาก backend
            error.errors = error.response.data.errors
        }

        let htmldata = '<div>'
        htmldata += `<div>'${error.message}</div>`
        htmldata += '<ul>'
        for (let i = 0; i < error.errors.length; i++) {
            htmldata += `<li>${error.errors[i]}</li>`
        }
        htmldata += '</ul>'
        htmldata += '</div>'
        messageDOM.innerHTML = htmldata
        messageDOM.className = 'message danger'
        console.log("Something wrong")
    }
}