/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/log', 'N/query', 'N/record', 'N/ui/dialog','N/https', 'N/url'],
/**
 * @param {currentRecord} currentRecord
 * @param {log} log
 * @param {query} query
 * @param {record} record
 * @param {dialog} dialog
 */
function(currentRecord, log, query, record, dialog, https,urlMod) {
    
    /**
     * Function to be executed after page is initialized.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.mode - The mode in which the record is being accessed (create, copy, or edit)
     *
     * @since 2015.2
     */
	
	
	var mode='';
	var hier_node='';
	
    function pageInit(scriptContext) {
    	mode = scriptContext.mode;
    }

    /**
     * Function to be executed when field is changed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
     * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
     *
     * @since 2015.2
     */
    function fieldChanged(scriptContext) {

    }

    /**
     * Function to be executed when field is slaved.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     *
     * @since 2015.2
     */
    function postSourcing(scriptContext) {

    }

    /**
     * Function to be executed after sublist is inserted, removed, or edited.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @since 2015.2
     */
    function sublistChanged(scriptContext) {

    }

    /**
     * Function to be executed after line is selected.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @since 2015.2
     */
    function lineInit(scriptContext) {

    }

    /**
     * Validation function to be executed when field is changed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
     * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
     *
     * @returns {boolean} Return true if field is valid
     *
     * @since 2015.2
     */
    function validateField(scriptContext) {

    }

    /**
     * Validation function to be executed when sublist line is committed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateLine(scriptContext) {

    }

    /**
     * Validation function to be executed when sublist line is inserted.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateInsert(scriptContext) {

    }

    /**
     * Validation function to be executed when record is deleted.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateDelete(scriptContext) {

    }

    /**
     * Validation function to be executed when record is saved.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @returns {boolean} Return true if record is valid
     *
     * @since 2015.2
     */
    function saveRecord(scriptContext) {

    }
    
    // QUESTA FUNZIONE 'NON STANDARD' DEVE ESSERE ËASSATA SENZA PARAMETRI
    function popola_staging(){
    	log.debug('entro in popolaStaging');
    	
    	//alert('entro in popolaStaging:'+mode);
    	
		// ----------------------------------- LANCIO LA RESTLET CHE RICHIAMA LA FUNZIONE MAP/REDUCE ---------------------------------- //
		log.debug({
			title: 'Richiamo la RESTLET:'
		});
		if(mode == 'create'){
			alert('Attenzione: non puoi utilizzare questa funzione in fase di creazione.');
			return false;
		}
    	else if(mode == 'edit'){
    		//alert('Sono in Edit');
    		var cRec = currentRecord.get();
    		var internalID = cRec.id;
    		// alert('projectId: '+internalID);
    		try {
    				var dataFromRestlet = https
    				//SANDBOX:
    				.get('/app/site/hosting/restlet.nl?script=1396&deploy=1&recID='+internalID);
    				// PRODUZIONE:
    				//.get('/app/site/hosting/restlet.nl?script=1403&deploy=1');
    				
    				/*
    				// LINK RELATIVO: evita di dover fare la modifica da sandbox a produzione
    				var url = urlMod.resolveScript({
    		            scriptId: 'customscript_dl_rl_chiama_mapreduce',
    		            deploymentId: 'customdeploy_dl_rl_chiama_mapreduce',
    		            returnExternalUrl: false,
    		            params: {parametername: 'value'}
    		        });
    				alert('collegamento script chiamata:'+url);
    		         // CHIAMO LA RESTLET:
    		        var dataFromRestlet = https.get({url: url});
    				*/
    				console.log(dataFromRestlet.body);
    				alert('Assegnamento bar code in corso');
    		} catch (e) {
    	    log.error(e.name);
    	    // alert('Il processo di inserimento seriali \u00E8 gi\u00E0 stato avviato da un altro utente:\n '+e.name +
    	    //		'\n Si prega di attendere il termine del processo prima di avviarne un altro.');
    	    alert('Errore di chiamata alla REstLet:\n '+ e.name +
    	    '\n  Impossibile aggiornare gli UPCCode'); 
    		}
    				
    		log.debug({
    			title: 'dataFromRestlet:', 
    			details: dataFromRestlet
    		});
    	} // FINE EDIT MODE
    	
		
		/*
		objForm.addButton({
            id: 'custpage_RL_button',
            label: 'POPOLA UPC Code',
            functionName:  dataFromRestlet
             
        });
		*/ 
		
					
		
	
	// ----------------------------------- FINE LANCIO DEL MAP/REDUCE ------------------------------------- //
  }
    

    return {
        pageInit: pageInit,
        popola_staging: popola_staging/*,
        fieldChanged: fieldChanged,
        postSourcing: postSourcing,
        sublistChanged: sublistChanged,
        lineInit: lineInit,
        validateField: validateField,
        validateLine: validateLine,
        validateInsert: validateInsert,
        validateDelete: validateDelete,
        saveRecord: saveRecord */
    };
    
});
