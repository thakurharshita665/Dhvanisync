FROM nginx:1.27-alpine
# Static web app: copy the files over nginx's default page so the app is what opens.
COPY index.html style.css parser.js speech.js scanner.js app.js /usr/share/nginx/html/
COPY vendor/ /usr/share/nginx/html/vendor/
EXPOSE 80
