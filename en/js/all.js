function toggleFullScreen() {

	document.$('#sub-submenu span a').mouseenter(function() {
		$(this).parent().parent().parent().css('background-color', 'black');
		$(this).parent().parent().prev().css('color', '#C0C0C0');
	});

	document$('#sub-submenu span a').mouseleave(function() {
		$(this).parent().parent().parent().css('background-color', '(');
		$(this).parent().parent().prev().css('color', '');
	});

}

function getUrlVars() {
    var vars = {};
    var parts = window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function(m,key,value) {
        vars[key] = value;
    });
    return vars;
}
