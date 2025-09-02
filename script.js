/* utils */

let habbits = []
const HABBIT_KEY = 'HABBIT_KEY'
let globalActivHabbitId

function loadData() {

    const habbitsString = localStorage.getItem(HABBIT_KEY)
    const habbitsArray = JSON.parse(habbitsString)

    if(Array.isArray(habbitsArray)) {
        habbits = habbitsArray
    }
}

function saveData() {
    localStorage.setItem(HABBIT_KEY, JSON.stringify(habbits))
}

function toggleModal() {
    
    if (page.modal.index.classList.contains('d-none')) {
        page.modal.index.classList.remove('d-none')
    } else {
        page.modal.index.classList.add('d-none')
    }
    
}

function resetForm(form, fields) {

	for (const field of fields) {
		form[field].value = ''
	}

}

function validateForm(form, fields) {

    const formData = new FormData(form)
    const res = {}

    for (const field of fields) {
        
        const fieldVal = formData.get(field)

        form[field].classList.remove('error')

        if (!fieldVal) {
            form[field].classList.add('error')
        }

        res[field] = fieldVal
        
    }

    let isValid = true

    for (const field of fields) {

        if (!res[field]) {
            isValid = false
        }

    }

    if (!isValid) {
        return 
    }

    return res
    
}

/* page */

const page = {
	nav: document.querySelector('.nav-list'),
	header: {
		h1: document.querySelector('h1'),
		progressPercent: document.querySelector('.progress__top-percent'),
		progressBar: document.querySelector('.progress__bar span'),
	},
    content: {
		habitsList: document.querySelector('.habits-list'),
		habitsListDay: document.querySelector('.habits-item__day'),
		//comment: document.querySelector('.habit__comment'),
	},
	modal: {
		index: document.querySelector('.modal'),
		icon: document.querySelector('.modal__form input[name="icon"')
	}
};

/* render */

function rerenderMenu(activeHabbit) {

    for (const habbit of habbits) {

        const existed = document.querySelector(`[nav-id="${habbit.id}"]`)

        if (!existed) {

            const elLi = document.createElement('li')
            const elBtn = document.createElement('button')
            elBtn.setAttribute('nav-id', habbit.id)
            elBtn.innerHTML = `<img src="img/${habbit.icon}.svg" alt="${habbit.name}">`
            elLi.append(elBtn)

            if (activeHabbit.id === habbit.id) {
                elBtn.classList.add('active')
            }

            page.nav.append(elLi)

            elBtn.addEventListener('click', () => rerender(habbit.id))
            
            continue

        }

        if (activeHabbit.id === habbit.id) {
            existed.classList.add('active')
        } else {
            existed.classList.remove('active')
        }
    }
}

function rerenderHead(activeHabbit) {

    page.header.h1.innerText = activeHabbit.name

    const progress = activeHabbit.days.length / activeHabbit.target > 1 ? 100 : activeHabbit.days.length / activeHabbit.target * 100
    
    page.header.progressPercent.innerText = progress.toFixed(0) + '%'
    page.header.progressBar.setAttribute('style', `width: ${progress}%`)
}

function rerenderContent(activeHabbit) {

    page.content.habitsList.innerHTML = ''

    for (const index in activeHabbit.days) {

        const elDiv = document.createElement('div')
        elDiv.classList.add('habits-item')
        elDiv.innerHTML = `<div class="habits-item__day">День ${Number(index) + 1}</div>
                        <div class="habits-item__bl">
                            <div class="habits-item__title">${activeHabbit.days[index].comment}</div>
                            <button class="habits-item__del" onclick=delDay(${index})>
                                <img src="img/del-ico.svg" alt="Удалить день ${Number(index) + 1}">
                            </button>
                        </div>`
        page.content.habitsList.append(elDiv)
        
    }

    page.content.habitsListDay.innerHTML = `День ${activeHabbit.days.length + 1}`
}

function rerender(activeHabbitId) {

    globalActivHabbitId = activeHabbitId
    const activeHabbit = habbits.find(habbit => habbit.id === activeHabbitId)

    if (!activeHabbit) {
        return
    }

    document.location.replace(document.location.pathname + '#' + activeHabbitId)

    rerenderMenu(activeHabbit)
    rerenderHead(activeHabbit)
    rerenderContent(activeHabbit)
}

/* days */

function addDays(event) {

    event.preventDefault()

    const data = validateForm(event.target, ['comment'])

    if (!data) {
        return
    }

    habbits = habbits.map(habbit => {

        if (habbit.id === globalActivHabbitId) {
            
            return {
                ...habbit,
                days: habbit.days.concat([{comment: data.comment}])
            }

        }

        return habbit
    })

    resetForm(event.target, ['comment'])
    rerender(globalActivHabbitId)
    saveData()
    
}

function delDay(index) {

    habbits = habbits.map(habbit => {

        if (habbit.id === globalActivHabbitId) {

            habbit.days.splice(index, 1)

            return {
                ...habbit,
                days: habbit.days
            }

        }

        return habbit

    })

    rerender(globalActivHabbitId)
    saveData()

}

/* habbits */

function setIcon(context, icon) {

    page.modal.icon.value = icon
    const activeIcon = document.querySelector('.modal__icons-list button.active')

    console.log(context)

    activeIcon.classList.remove('active')
    context.classList.add('active')
}

function addHabbit(event) {
    
    event.preventDefault()

    const data = validateForm(event.target, ['name', 'purpose', 'icon'])

    if (!data) {
        return
    }

    const maxId = habbits.reduce((acc, habbit) => acc > habbit.id ? acc : habbit.id, 0)

    habbits.push({
        id: maxId + 1,
        name: data.name,
        purpose: data.purpose,
        icon: data.icon,
        days: []
    })

    resetForm(event.target, ['name', 'purpose'])
    toggleModal()
    saveData()
    rerender(maxId + 1)

}

/* init */

(function(){

    loadData()

    const hashId = Number(document.location.hash.replace('#', ''))
    const urlHabbit = habbits.find(habbit => habbit.id == hashId)

    if (urlHabbit) {
        rerender(urlHabbit.id)
    } else {
        rerender(habbits[0].id)
    }
    
}())