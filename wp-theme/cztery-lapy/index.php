<?php
// Prosty plik index — całość treści renderują szablony (front-page.php, page-leki.php, page-poradnik.php).
get_header();
?>
<main class="max-w-6xl mx-auto px-6 py-12">
	<h1 class="text-3xl font-display uppercase tracking-tight"><?php the_title(); ?></h1>
	<div class="mt-6 text-sm leading-relaxed"><?php while ( have_posts() ) : the_post(); the_content(); endwhile; ?></div>
</main>
<?php
get_footer();
