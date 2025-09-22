const base_URL = 'http://localhost:8000'
window.onload = async () => { //window.onload if html ready มันจะ click ไปยังfunctionที่ทำไว้ได้ เหมือน __constructor__ function ไรประมานนั้น
    await loadData()
}

const loadData = async () => {
    console.log('on load')
    //1, Load user ทั้งหมดออกมาจาก API
    const response = await axios.get(`${base_URL}/users`)

    console.log(response.data)
    let htmlData = '<div>'
    //2. นำuser data กลับเข้า html
    for (let i = 0; i < response.data.length; i++) {
        let user = response.data[i]
        htmlData += `<div>${user.id} : ${user.firstname} ${user.lastname} |Management|
        <a class="edit" href="register_form_default_sec.html?id=${user.id}"><button>Edit</button></a>
        <button class = "delete" data-id="${user.id}">Delete</button></div>`
    }
    htmlData += '</div>'
    user.innerHTML = htmlData

    // button class = 'delete' has born
    const deleteDOMs = document.getElementsByClassName('delete')

    for (let i = 0; i < deleteDOMs.length; i++) {
        deleteDOMs[i].addEventListener('click', async (event) => {
            //ดึง id ออกมา
            const id = event.currentTarget.dataset.id; //acces ไปยัง data attributeตัวเอง
            try {
                await axios.delete(`${base_URL}/users/${id}`)
                loadData() //recursive
            } catch (error) {
                console.log(`error`, error)
            }

        })
    }
}