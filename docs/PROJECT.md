# Project brief: Lotti

Lotti is a website for an independent massage business. Appointments used to be booked over WhatsApp or by phone, which made the schedule hard to keep track of and sometimes led to double bookings.

On the website, clients can browse the service catalog (massage type, duration, and price) and book an appointment by choosing the date, time, and service they want. The owner manages her services, time slots, clients, and appointments from an admin panel.

## Processes (CRUD)

The project has four CRUD modules: Services, Clients, Time slots, and Appointments.

### 1. Services (catalog)
- **Create:** the admin adds a massage with a name, description, duration, and price.
- **Read:** clients see the full catalog and the details of each service.
- **Update:** the admin changes the price, duration, or description.
- **Delete:** the admin removes a service she no longer offers.

### 2. Clients
- **Create:** the client signs up with their name, phone number, and email.
- **Read:** the admin sees the list of clients and their details.
- **Update:** the client or the admin corrects the contact details.
- **Delete:** the admin deletes a client.

### 3. Available time slots
- **Create:** the admin sets the days and times she is open.
- **Read:** clients see which times are free when they book.
- **Update:** the admin changes a time slot (for example, a day she can't work).
- **Delete:** the admin removes a time slot.

### 4. Appointments
- **Create:** the client books an appointment by choosing the date, time, and type of service.
- **Read:** the client sees their appointments; the admin sees every appointment for the day or the week.
- **Update:** the date, time, or service of an appointment is changed (rescheduling).
- **Delete:** an appointment is cancelled and its time slot becomes free again.

## Color palette and fonts

| Color | Hex | Use |
|-------|-----|-----|
| Sage green | `#8FA998` | Primary color: header and buttons |
| Light beige | `#F2E8DC` | Page background |
| Soft terracotta | `#C98B6B` | Accents and the "Book an appointment" button |
| Dark brown | `#4A3F35` | Text |
| White | `#FFFFFF` | Catalog cards and forms |

## Technology and architecture

- **Frontend:** React. Shows the catalog, the booking form, and the admin panel.
- **Backend:** Node.js with Express. Exposes a REST API with routes for each CRUD module (`/services`, `/clients`, `/slots`, `/appointments`) using GET, POST, PUT, and DELETE.
- **Version control:** Git, with a repository on GitHub.

**Architecture:** client-server. The React frontend sends requests to the Express REST API, and the backend responds with JSON data.
