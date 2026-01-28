/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/email', 'N/file', 'N/log', 'N/query', 'N/record', 'N/runtime', 'N/search', 'N/task/accounting/recognition','N/error','N/task'],
/**
 * @param {email} email
 * @param {file} file
 * @param {log} log
 * @param {query} query
 * @param {record} record
 * @param {runtime} runtime
 * @param {search} search
 * @param {recognition} recognition
 */
function(email, file, log, query, record, runtime, search, recognition, error, task) {
   
	function EuropeoAnglosassone(dataSearch){
		log.debug('dataSearch: ' + dataSearch);
		var cmdArray = dataSearch.split("/");
		for (var i = 0; i < cmdArray.length; i++){
			  msgText = cmdArray[i];
		}
		newDate= String(cmdArray[1]+'/'+cmdArray[0]+'/'+cmdArray[2]);
		log.debug('newDate: ' + newDate);
		
		return newDate;
	}
	
	// Differenza tra array:
	function arr_diff(a1, a2) {

	    var a = [], diff = [];

	    for (var i = 0; i < a1.length; i++) {
	        a[a1[i]] = true;
	    }

	    for (var i = 0; i < a2.length; i++) {
	        if (a[a2[i]]) {
	            delete a[a2[i]];
	        } else {
	            a[a2[i]] = true;
	        }
	    }

	    for (var k in a) {
	        diff.push(k);
	    }

	    return diff;
	}
	
	function getUnique(array){
        var uniqueArray = [];
        
        // Loop through array values
        for(i=0; i < array.length; i++){
            if(uniqueArray.indexOf(array[i]) === -1) {
                uniqueArray.push(array[i]);
            }
        }
        return uniqueArray;
    }
	
	function Trova_figli(id){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " i.id as disp, i.itemid " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  i.parent = '"+ id +"' "+
	        "  order by i.id ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		//alert('Query lunghezza Item/name: '+sql_check)
		log.debug({
			title: 'query figli:', 
			details: sql_check
		});
		
		log.debug({
			title: 'Risultato query trova figli: ', 
			details: results_check
		});
		
		var figli =new Array();
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			figli.push(row.value.getValue(0)+':'+row.value.getValue(1));
			// alert('figlio: '+row.value.getValue(0));
			log.debug({
				title: 'figlio: ', 
				details: row.value.getValue(1)
			});
            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		// --------------------------------------- //
		return figli;
	}

	// email con gli errori:
	function Email_error(e, stage)
    {
        log.error('Stage: ' + stage + ' failed', e);

        var author = -5;
        var recipients = 'andrea.astarita@m3gcons.it';
        var subject = 'Map/Reduce script ' + runtime.getCurrentScript().id + ' failed for stage: ' + stage;
        var body = 'An error occurred with the following information:\n' +
                   'Error code: ' + e.name + '\n' +
                   'Error msg: ' + e.message;

        email.send({
            author: author,
            recipients: recipients,
            subject: subject,
            body: body
        });
    }
	
	// email con gli errori:
	function Send_Email_Duplicati(dup){
         
		 log.error('Duplicati: ' + dup);

         var author = -5;
         var recipients = /*'andrea.astarita@m3gcons.it',*/'andrea.warlock@gmail.com';
         var subject = 'Map/Reduce script ' + runtime.getCurrentScript().id;
         var body = 'Sono presenti i seguenti duplicati: '+dup;
         /*
         var body = 'An error occurred with the following information:\n' +
                    'Error code: ' + e.name + '\n' +
                    'Error msg: ' + e.message;
         */
         email.send({
             author: author,
             recipients: recipients,
             subject: subject,
             body: body
         });
     }
	
	 function handleErrorIfAny(summary)
     {
         var inputSummary = summary.inputSummary;
         var mapSummary = summary.mapSummary;
         var reduceSummary = summary.reduceSummary;

         if (inputSummary.error)
         {
             var e = error.create({
                 name: 'INPUT_STAGE_FAILED',
                 message: inputSummary.error
             });
             Email_error(e, 'getInputData');
         }

       //  handleErrorInStage('map', mapSummary);
       //  handleErrorInStage('reduce', reduceSummary);
     }
	
    /**
     * Marks the beginning of the Map/Reduce process and generates input data.
     *
     * @typedef {Object} ObjectRef
     * @property {number} id - Internal ID of the record instance
     * @property {string} type - Record type id
     *
     * @return {Array|Object|Search|RecordRef} inputSummary
     * @since 2015.1
     */
	
	 
    function getInputData(context) {
    	log.debug({
			title: 'context: ', 
			details: context
			});
    	
    	// --------------- PASSAGGIO DEL PARAMETRO dallo script RESTLET che chiama il Map/Reduce:
    	// Il parametro deve essere definito insieme alla script
    	var completionScriptParameterName = 'custscript_id_rec';
        var resFileId = runtime.getCurrentScript().getParameter({
            name: completionScriptParameterName
        });
        
    	log.debug({
			title: 'resFileId: ', 
			details: resFileId
		});
    	
    	
    	var seriali_buoni = new Array();
    	// ESTRAGGO TUTTI I FIGLI: 
    	seriali_buoni = Trova_figli(resFileId);
        // RESTITUISCO UN ARRAY!
        return seriali_buoni
        
    }

    /**
     * Executes when the map entry point is triggered and applies to each key/value pair.
     *
     * @param {MapSummary} context - Data collection containing the key/value pairs to process through the map stage
     * @since 2015.1
     */
    function map(context) {
    	log.debug('SONO NEL MAPPING:');
    	
    	/*
    	var valorek= context.key;
    	log.debug({
			title: 'valorek: ', 
			details: valorek
			});
    	*/
    	
    	// REcupero i valori dei figli
    	var ArrElement= context.value;
    	log.debug({
			title: 'ArrElement: ', 
			details: ArrElement
			});
    	
    	// var id_itemName = ArrElement.split(':');
    	
    	// Suddivido gli elementi in ID e ItemName:
    	var id = ArrElement.split(':')[0].replace('"','');
    	var itemName = ArrElement.split(':')[1].replace('"','');
    	
    	log.debug({
			title: 'id: ', 
			details: id
			});
    	log.debug({
			title: 'itemName: ', 
			details: itemName
			});
    	
    	// Cambio il Name che in pratica è l'ID che vediamo sulla maschera:
		var Item_figlio_load = record.load({
			type: 'inventoryitem', 
			id: id,
			isDynamic: true,
		});
		//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
		Item_figlio_load.setValue({
		      fieldId: 'upccode',
		      value: itemName,
		      enableSourcing: true,
		      ignoreMandatoryFields: true
		});
		
		var salva_Item = Item_figlio_load.save();
		log.debug('UPC Code Inserito', 'Id: ' + salva_Item);
	
		 context.write({
	        key: stagID,
	        value: 1
	    });
    }

    /**
     * Executes when the reduce entry point is triggered and applies to each group.
     *
     * @param {ReduceSummary} context - Data collection containing the groups to process through the reduce stage
     * @since 2015.1
     */
    function reduce(context) {
    	log.debug('Sono in REDUCE:');
    	var stagID = context.key;
    	var ultimo = context.value;
    	
    	log.debug({
			title: 'stagID: ', 
			details: stagID
			});
    	log.debug({
			title: 'ultimo: ', 
			details: ultimo
			});
    	
    	// MODIFICO I RECORD DI STAGING:
		// Modificare il flag ELABORATO nel record della tabella di staging appena elaborato:
    	/*
    	var stag_load = record.load({
			type: 'customrecord_dl_staging_seriali_so', 
			id: stagID,
			isDynamic: true,
		});
    	
    	log.debug('Sto aggiornando la staging');
		//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
    	stag_load.setValue({
		      fieldId: 'custrecord_stag_elaborato',
		      value: true,
		      enableSourcing: true,
		        ignoreMandatoryFields: true
		    });
    	
    	var salva_stag = stag_load.save();
		log.debug('Tabella di staging aggiornata. ', 'Id: ' + salva_stag);
    	*/
    }


    /**
     * Executes when the summarize entry point is triggered and applies to the result set.
     *
     * @param {Summary} summary - Holds statistics regarding the execution of a map/reduce script
     * @since 2015.1
     */
    function summarize(summary) {
    	
    	log.debug('Il summarize non viene utilizzato in questo caso. ');
    	
    }

    return {
    	
        getInputData: getInputData,
        map: map,
        reduce: reduce,
        summarize: summarize
    };
    
});
