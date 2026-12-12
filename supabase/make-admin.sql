-- Sign in to the site once with Google, then run this with your own email.
update profiles set role = 'admin' where email = 'YOUR_EMAIL@gmail.com';
