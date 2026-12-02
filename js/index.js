const joinNowButton = document.getElementById("join-now-button");
const loggedInUser = localStorage.getItem("supabase_user");
const accessToken = localStorage.getItem("supabase_access_token");
const newEventNav = document.getElementById("newEventNav");

if (newEventNav && (!loggedInUser || !accessToken)) {
    newEventNav.style.display = "none";
}

if (joinNowButton && loggedInUser && accessToken) {
    joinNowButton.style.display = "none";
}

function updateNavigationForSession() {
    const loginLink = document.querySelector(".navigation .join-button");
    const storedUser = localStorage.getItem("supabase_user");
    const accessToken = localStorage.getItem("supabase_access_token");

    if (!loginLink) {
        return;
    }

    if (!storedUser || !accessToken) {
        loginLink.textContent = "Login";
        loginLink.href = "login.html";
        loginLink.removeAttribute("aria-label");
        return;
    }

    async function logOut(event) {
        event.preventDefault();

        if (!window.confirm("Do you want to log out?")) {
            return;
        }

        try {
            await fetch("https://zrwqmsyhmsibghespsjd.supabase.co/auth/v1/logout", {
                method: "POST",
                headers: {
                    "apikey": "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S",
                    "Authorization": "Bearer " + accessToken
                }
            });

        } catch (error) {
            console.error("Logout error:", error);
        }

        localStorage.removeItem("supabase_access_token");
        localStorage.removeItem("supabase_refresh_token");
        localStorage.removeItem("supabase_user");
        window.location.href = "login.html";
    }

    loginLink.href = "#";
    loginLink.setAttribute("aria-label", "Log out");
    loginLink.addEventListener("click", logOut);

    try {
        const user = JSON.parse(storedUser);
        const metadata = user.user_metadata || {};
        const firstName = metadata.first_name;
        const lastName = metadata.last_name;
        const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

        loginLink.textContent = (fullName || user.email || "Account") + " — Logout";
    } catch (error) {

        loginLink.textContent = "Account — Logout";
    }
}

updateNavigationForSession();


const calendarDates = document.querySelector('.calendar-dates');
const monthYear = document.getElementById('month-year');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');

if (calendarDates && monthYear && prevMonthBtn && nextMonthBtn) {
    const SUPABASE_URL = "https://zrwqmsyhmsibghespsjd.supabase.co";
    const SUPABASE_ANON_KEY = "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S";
    const today = new Date();

    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    
    let calendarEvents = [];

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    async function loadCalendarEvents() {
        try {
            const response = await fetch(
                SUPABASE_URL + '/rest/v1/EventRequest?select=*',
                {
                    headers: {
                        'apikey': SUPABASE_ANON_KEY,
                        'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
                    },
                    cache: 'no-store'
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(
                    `Supabase error (${response.status}): ${errorText}`
                );
            }

            calendarEvents = await response.json();

            console.log("Calendar events load:", calendarEvents);

            renderCalendar(currentMonth, currentYear);

        } catch (error) {
            console.error("Calendar load error:", error);
        }
    }

    function getEventsForDate(year, month, dayNumber) {
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`;
        return calendarEvents.filter((event) => {
            if (!event.Date) return false;
            return String(event.Date).slice(0, 10) === dateKey;
        });
    }

    function renderCalendar(month, year) {
        calendarDates.innerHTML = '';
        monthYear.textContent = `${months[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            const blank = document.createElement('div');
            blank.className = 'calendar-blank';
            calendarDates.appendChild(blank);
        }

        for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
            const dayEvents = getEventsForDate(year, month, dayNumber);
            const day = document.createElement('button');
            day.type = 'button';
            day.className = 'calendar-day';

            const dayNumberSpan = document.createElement('span');
            dayNumberSpan.className = 'calendar-day-number';
            dayNumberSpan.textContent = dayNumber;
            day.appendChild(dayNumberSpan);

            if (
                dayNumber === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear()
            ) {
                day.classList.add('current-date');
            }

            if (dayEvents.length > 0) {
                day.classList.add('has-event');

                const indicator = document.createElement('span');
                indicator.className = 'event-indicator';
                indicator.setAttribute('aria-hidden', 'true');
                day.appendChild(indicator);

                const eventNames = dayEvents.map((event) =>
                    event.Location || event.Name || 'Pickleball event'
                ).join(', ');
                day.setAttribute('aria-label',
                    `${months[month]} ${dayNumber}, ${year}: ${dayEvents.length} event(s) - ${eventNames}`
                );
                day.title = dayEvents.map((event) => {
                    const name = event.Name ? event.Name + ' — ' : '';
                    return name + (event.Location || 'Pickleball event') +
                        (event.Time ? ' at ' + event.Time : '');
                }).join('\n');
            } else {
                day.setAttribute('aria-label', `${months[month]} ${dayNumber}, ${year}`);
            }

            day.addEventListener('click', () => showEventsForDate(year, month, dayNumber, dayEvents));

            calendarDates.appendChild(day);
        }

        updateEventList(month, year);
    }

    function showEventsForDate(year, month, dayNumber, dayEvents) {
        const eventList = document.getElementById('calendar-event-list');

        if (!eventList) return;

        eventList.innerHTML = '';
       
        const heading = `${months[month]} ${dayNumber}, ${year}`;

        const dateHeading = document.createElement('strong');
        dateHeading.textContent = heading;
        eventList.appendChild(dateHeading);

        if (dayEvents.length === 0) {
            const empty = document.createElement('li');
            empty.textContent = 'no events scheduld.';
            eventList.appendChild(empty);
            return;
        }

        dayEvents.forEach((event) => {
            const item = document.createElement('li');
            addEventDetails(item, event);
            eventList.appendChild(item);
        });
    }

    function addEventDetails(item, event) {
        const title = document.createElement('strong');
        title.textContent = event.Name ? event.Name : 'Pickleball event';
        item.appendChild(title);

        if (event.Location) {

            const location = document.createElement('div');
            location.textContent = `Location: ${event.Location}`;
            item.appendChild(location);
        }

        if (event.Time) {
            const time = document.createElement('div');
            time.textContent = `Time: ${event.Time}`;
            item.appendChild(time);
        }

        const skillLevel = event.SkillLevel ?? event.skill_level ?? event.skillLevel;
        if (skillLevel !== null && skillLevel !== undefined && String(skillLevel).trim() !== '') {
            const skill = document.createElement('div');

            skill.textContent = `Skill level: ${skillLevel}`;
            item.appendChild(skill);
        }

        const peopleNeeded = event.PeopleNeeded ?? event.people_needed ?? event.peopleNeeded;
        if (peopleNeeded !== null && peopleNeeded !== undefined && String(peopleNeeded).trim() !== '') {
            const people = document.createElement('div');

            people.textContent = `People needed: ${peopleNeeded}`;
            item.appendChild(people);
        }

        const phoneNumber = event.PhoneNumber ?? event.phone_number ?? event.phoneNumber;
        if (phoneNumber !== null && phoneNumber !== undefined && String(phoneNumber).trim() !== '') {
            const phone = document.createElement('div');
            
            phone.textContent = `Phone number: ${phoneNumber}`;
            item.appendChild(phone);
        }

        if (event.Description) {
            const description = document.createElement('div');
            description.textContent = `Description: ${event.Description}`;
            item.appendChild(description);
        }
    }

    function updateEventList(month, year) {
        const eventList = document.getElementById('calendar-event-list');
        if (!eventList) return;

        eventList.innerHTML = '';
        const monthEvents = calendarEvents.filter((event) => {
            if (!event.Date) return false;
            const eventDate = new Date(String(event.Date).slice(0, 10) + 'T00:00:00');
            return eventDate.getFullYear() === year && eventDate.getMonth() === month;
        }).sort((a, b) => String(a.Date).localeCompare(String(b.Date)));

        const heading = document.createElement('strong');
        heading.textContent = monthEvents.length
            ? `Events in ${months[month]}`
            : `No events in ${months[month]}`;
        eventList.appendChild(heading);

        monthEvents.slice(0, 5).forEach((event) => {
            const item = document.createElement('li');
            const date = String(event.Date).slice(8, 10);

            const dateLabel = document.createElement('strong');
            dateLabel.textContent = `${date}: `;
            item.appendChild(dateLabel);

            addEventDetails(item, event);
            eventList.appendChild(item);
        });
    }

    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentMonth, currentYear);
    });

    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentMonth, currentYear);
    });

    loadCalendarEvents();
}
