-- Happy Care Clinic: starting data, taken from the original pages
-- (service list on the booking page, doctors on the home page, ₱500 on every service page).

insert into public.departments (name) values
  ('General Medicine'), ('OB-GYN'), ('Pediatrics'), ('Dermatology');

insert into public.services (name, price, department_id)
select s.name, 500, d.id
from (values
  ('General Check-up',                 'General Medicine'),
  ('Vaccination / Immunization',       'General Medicine'),
  ('Fever / Flu Consultation',         'General Medicine'),
  ('Blood Pressure Monitoring',        'General Medicine'),
  ('Diabetes Screening',               'General Medicine'),
  ('Medical Certificate',              'General Medicine'),
  ('Follow-up Consultation',           'General Medicine'),
  ('Prenatal Check-up',                'OB-GYN'),
  ('Ultrasound',                       'OB-GYN'),
  ('Family Planning',                  'OB-GYN'),
  ('Menstrual Problems Consultation',  'OB-GYN'),
  ('Pregnancy Test & Monitoring',      'OB-GYN'),
  ('Pap Smear / Cervical Screening',   'OB-GYN'),
  ('Growth & Development Monitoring',  'Pediatrics'),
  ('Nutrition Consultation',           'Pediatrics'),
  ('Newborn Care',                     'Pediatrics'),
  ('Fever / Cough Consultation',       'Pediatrics'),
  ('Acne Treatment',                   'Dermatology'),
  ('Skin Consultation',                'Dermatology'),
  ('Allergy / Rash Treatment',         'Dermatology'),
  ('Eczema & Psoriasis Care',          'Dermatology'),
  ('Wart / Mole Removal',              'Dermatology'),
  ('Chemical Peel / Facial Treatments','Dermatology'),
  ('Hair Loss Treatment',              'Dermatology')
) as s(name, department)
join public.departments d on d.name = s.department;

insert into public.doctors (name, specialty, department_id)
select doc.name, doc.specialty, d.id
from (values
  ('Dr. Puma',  'M.D., DPCP (Internal Medicine)',           'General Medicine'),
  ('Dr. Luca',  'M.D., DPDS (Dermatology)',                 'Dermatology'),
  ('Dra. Babu', 'M.D., DPOGS (Obstetrics and Gynecology)',  'OB-GYN'),
  ('Dra. Coli', 'M.D., DPPS (Pediatrics)',                  'Pediatrics')
) as doc(name, specialty, department)
join public.departments d on d.name = doc.department;

select public.generate_time_slots(current_date, 60);
