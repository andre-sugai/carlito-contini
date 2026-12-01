/**
 * modal-pdf.js - Carlito Contini Website
 * Modal viewer for PDF documents (Dissertação)
 */

$(document).ready(function() {
    function openPdfModal(pdfUrl, title, subtitle) {
        if (title) {
            $('#modal-dissertacao-title').text(title);
        }
        if (subtitle) {
            $('#modal-dissertacao-subtitle').html(subtitle);
        }
        if (pdfUrl) {
            $('#modal-download-btn').attr('href', pdfUrl);
            var filename = pdfUrl.substring(pdfUrl.lastIndexOf('/') + 1);
            $('#modal-download-btn').attr('download', filename);
            $('#modal-fallback-btn').attr('href', pdfUrl);
            $('#modal-pdf-frame').attr('src', pdfUrl + '#toolbar=1&view=FitH');
        }

        $('#modal-dissertacao').stop(true, true).fadeIn(200, function() {
            $(this).addClass('active').attr('aria-hidden', 'false');
        });
        $('body').css('overflow', 'hidden');
    }

    function closePdfModal() {
        $('#modal-dissertacao').stop(true, true).fadeOut(200, function() {
            $(this).removeClass('active').attr('aria-hidden', 'true');
            $('#modal-pdf-frame').attr('src', '');
        });
        $('body').css('overflow', '');
    }

    // Trigger on clicking any link with .btn-modal-dissertacao or .btn-modal-pdf
    $(document).on('click', '.btn-modal-dissertacao, .btn-modal-pdf', function(e) {
        e.preventDefault();
        var pdfUrl = $(this).data('pdf') || $(this).attr('href');
        var title = $(this).data('title') || 'DISSERTATION';
        var subtitle = $(this).data('subtitle') || '';
        openPdfModal(pdfUrl, title, subtitle);
    });

    // Close button
    $(document).on('click', '.btn-modal-close', function(e) {
        e.preventDefault();
        closePdfModal();
    });

    // Click outside modal container
    $(document).on('click', '#modal-dissertacao', function(e) {
        if ($(e.target).closest('.modal-container').length === 0) {
            closePdfModal();
        }
    });

    // Close on Escape key
    $(document).on('keydown', function(e) {
        if (e.keyCode === 27 && $('#modal-dissertacao').is(':visible')) {
            closePdfModal();
        }
    });
});
