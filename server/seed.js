const db = require('./db');
const bcrypt = require('bcryptjs');

console.log('Seeding database...');

// Clear existing data
db.exec(`
  DELETE FROM workflows;
  DELETE FROM offers;
  DELETE FROM interviews;
  DELETE FROM training_enrollments;
  DELETE FROM trainings;
  DELETE FROM project_trainees;
  DELETE FROM trainees;
  DELETE FROM vendors;
  DELETE FROM projects;
  DELETE FROM client_contacts;
  DELETE FROM clients;
  DELETE FROM users;
`);

// Create users
const pw = bcrypt.hashSync('password123', 10);
const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');

insertUser.run('John Manager', 'john@abccorp.com', pw, 'account_manager');
insertUser.run('Sarah Manager', 'sarah@abccorp.com', pw, 'account_manager');
insertUser.run('Mike Client', 'mike@techstart.com', pw, 'client');
insertUser.run('Lisa Client', 'lisa@globalfin.com', pw, 'client');

// Create clients
const insertClient = db.prepare('INSERT INTO clients (name, industry, status) VALUES (?, ?, ?)');
insertClient.run('TechStart Inc', 'Technology', 'active');
insertClient.run('Global Finance Ltd', 'Banking & Finance', 'active');
insertClient.run('HealthPlus Corp', 'Healthcare', 'active');
insertClient.run('EduLearn Systems', 'Education', 'active');
insertClient.run('RetailMax', 'Retail', 'inactive');

// Create client contacts
const insertContact = db.prepare('INSERT INTO client_contacts (client_id, user_id, name, designation, email, phone) VALUES (?, ?, ?, ?, ?, ?)');
insertContact.run(1, 3, 'Mike Client', 'Project Lead', 'mike@techstart.com', '+1-555-0101');
insertContact.run(1, null, 'Anna Wilson', 'HR Manager', 'anna@techstart.com', '+1-555-0102');
insertContact.run(2, 4, 'Lisa Client', 'VP Technology', 'lisa@globalfin.com', '+1-555-0201');
insertContact.run(3, null, 'Dr. James Brown', 'CTO', 'james@healthplus.com', '+1-555-0301');
insertContact.run(4, null, 'Prof. Emily Davis', 'Director', 'emily@edulearn.com', '+1-555-0401');

// Create projects
const insertProject = db.prepare('INSERT INTO projects (client_id, name, type, status, account_manager_id) VALUES (?, ?, ?, ?, ?)');
insertProject.run(1, 'Cloud Migration Staffing', 'on-site', 'active', 1);
insertProject.run(1, 'QA Automation Team', 'off-site', 'active', 1);
insertProject.run(2, 'Data Analytics Unit', 'on-site', 'active', 2);
insertProject.run(3, 'EHR Implementation Support', 'off-site', 'active', 1);
insertProject.run(4, 'LMS Development Team', 'on-site', 'completed', 2);

// Create vendors
const insertVendor = db.prepare('INSERT INTO vendors (name, specialization, contact_email, phone) VALUES (?, ?, ?, ?)');
insertVendor.run('SkillForge Academy', 'Computer Skills, Business Skills', 'info@skillforge.com', '+1-555-1001');
insertVendor.run('LogicMasters Institute', 'Logic Skills, Computer Skills', 'contact@logicmasters.com', '+1-555-1002');
insertVendor.run('BizPro Training', 'Business Skills', 'hello@bizpro.com', '+1-555-1003');
insertVendor.run('TechCert Global', 'Computer Skills, Certification', 'admin@techcert.com', '+1-555-1004');
insertVendor.run('MindSharp Solutions', 'Logic Skills, Business Skills', 'team@mindsharp.com', '+1-555-1005');

// Create trainees
const insertTrainee = db.prepare('INSERT INTO trainees (name, email, phone, status) VALUES (?, ?, ?, ?)');
insertTrainee.run('Alex Johnson', 'alex.j@email.com', '+1-555-2001', 'training');
insertTrainee.run('Priya Patel', 'priya.p@email.com', '+1-555-2002', 'certified');
insertTrainee.run('David Chen', 'david.c@email.com', '+1-555-2003', 'sourced');
insertTrainee.run('Maria Garcia', 'maria.g@email.com', '+1-555-2004', 'interviewed');
insertTrainee.run('Robert Kim', 'robert.k@email.com', '+1-555-2005', 'offered');
insertTrainee.run('Sophie Turner', 'sophie.t@email.com', '+1-555-2006', 'hired');
insertTrainee.run('James Wilson', 'james.w@email.com', '+1-555-2007', 'sourced');
insertTrainee.run('Fatima Ahmed', 'fatima.a@email.com', '+1-555-2008', 'training');

// Assign trainees to projects
const insertPT = db.prepare('INSERT INTO project_trainees (project_id, trainee_id, status) VALUES (?, ?, ?)');
insertPT.run(1, 1, 'training');
insertPT.run(1, 2, 'certified');
insertPT.run(1, 3, 'sourced');
insertPT.run(2, 4, 'interviewed');
insertPT.run(2, 5, 'offered');
insertPT.run(3, 6, 'hired');
insertPT.run(3, 7, 'sourced');
insertPT.run(4, 8, 'training');

// Create trainings
const insertTraining = db.prepare('INSERT INTO trainings (project_id, type, vendor_id, paid_by, status) VALUES (?, ?, ?, ?, ?)');
insertTraining.run(1, 'computer', 1, 'abc', 'in_progress');
insertTraining.run(1, 'business', 3, 'client', 'planned');
insertTraining.run(1, 'logic', 2, 'abc', 'planned');
insertTraining.run(2, 'computer', 4, 'trainee', 'completed');
insertTraining.run(3, 'business', 3, 'abc', 'completed');
insertTraining.run(3, 'logic', 5, 'client', 'completed');
insertTraining.run(4, 'computer', 1, 'abc', 'in_progress');

// Create enrollments
const insertEnroll = db.prepare('INSERT INTO training_enrollments (training_id, trainee_id, status, certified) VALUES (?, ?, ?, ?)');
insertEnroll.run(1, 1, 'in_progress', 0);
insertEnroll.run(1, 2, 'completed', 1);
insertEnroll.run(4, 4, 'completed', 1);
insertEnroll.run(4, 5, 'completed', 1);
insertEnroll.run(5, 6, 'completed', 1);
insertEnroll.run(7, 8, 'in_progress', 0);

// Create interviews
const insertInterview = db.prepare('INSERT INTO interviews (project_id, trainee_id, scheduled_date, result, notes) VALUES (?, ?, ?, ?, ?)');
insertInterview.run(2, 4, '2026-03-10', 'shortlisted', 'Strong technical skills');
insertInterview.run(2, 5, '2026-03-08', 'shortlisted', 'Excellent communication');
insertInterview.run(3, 6, '2026-02-28', 'shortlisted', 'Perfect fit for the role');

// Create offers
const insertOffer = db.prepare('INSERT INTO offers (interview_id, trainee_id, project_id, status, offer_date) VALUES (?, ?, ?, ?, ?)');
insertOffer.run(2, 5, 2, 'offered', '2026-03-09');
insertOffer.run(3, 6, 3, 'accepted', '2026-03-01');

// Create a sample workflow for project 1
const sampleWorkflow = {
    nodes: [
        { id: 'start-1', type: 'startNode', position: { x: 250, y: 0 }, data: { label: 'Project Start' } },
        { id: 'decision-1', type: 'decisionNode', position: { x: 225, y: 120 }, data: { label: 'Project Type', question: 'Is the project on-site or off-site?', value: 'on-site' } },
        { id: 'decision-2', type: 'decisionNode', position: { x: 225, y: 240 }, data: { label: 'Training Required?', question: 'Is training required?', value: 'yes' } },
        { id: 'training-1', type: 'trainingNode', position: { x: 50, y: 380 }, data: { label: 'Computer Skills', trainingType: 'computer', vendor: 'SkillForge Academy', paidBy: 'abc' } },
        { id: 'training-2', type: 'trainingNode', position: { x: 350, y: 380 }, data: { label: 'Business Skills', trainingType: 'business', vendor: 'BizPro Training', paidBy: 'client' } },
        { id: 'decision-3', type: 'decisionNode', position: { x: 225, y: 520 }, data: { label: 'Certification Required?', question: 'Is certification required?', value: 'yes' } },
        { id: 'interview-1', type: 'interviewNode', position: { x: 225, y: 650 }, data: { label: 'Client Interview' } },
        { id: 'offer-1', type: 'offerNode', position: { x: 225, y: 780 }, data: { label: 'Offer & Hire' } },
        { id: 'end-1', type: 'endNode', position: { x: 250, y: 910 }, data: { label: 'Process Complete' } },
    ],
    edges: [
        { id: 'e-start-d1', source: 'start-1', target: 'decision-1', animated: true },
        { id: 'e-d1-d2', source: 'decision-1', target: 'decision-2', label: 'On-site' },
        { id: 'e-d2-t1', source: 'decision-2', target: 'training-1', label: 'Yes' },
        { id: 'e-d2-t2', source: 'decision-2', target: 'training-2', label: 'Yes' },
        { id: 'e-t1-d3', source: 'training-1', target: 'decision-3' },
        { id: 'e-t2-d3', source: 'training-2', target: 'decision-3' },
        { id: 'e-d3-i1', source: 'decision-3', target: 'interview-1', label: 'Yes' },
        { id: 'e-i1-o1', source: 'interview-1', target: 'offer-1' },
        { id: 'e-o1-end', source: 'offer-1', target: 'end-1' },
    ],
};

db.prepare('INSERT INTO workflows (project_id, name, definition) VALUES (?, ?, ?)').run(1, 'Cloud Migration Workflow', JSON.stringify(sampleWorkflow));

console.log('Database seeded successfully!');
console.log('');
console.log('Demo accounts:');
console.log('  Account Manager: john@abccorp.com / password123');
console.log('  Account Manager: sarah@abccorp.com / password123');
console.log('  Client: mike@techstart.com / password123');
console.log('  Client: lisa@globalfin.com / password123');
