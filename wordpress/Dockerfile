# Official WordPress image, on Shipo's port (8080). HTTPS behind the proxy is handled by the image's
# wp-config (it trusts X-Forwarded-Proto). Uploads, plugins and themes live in /var/www/html: mount a volume there.
FROM wordpress:6-apache
RUN sed -i 's/Listen 80$/Listen 8080/' /etc/apache2/ports.conf \
 && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:8080>/' /etc/apache2/sites-available/000-default.conf
